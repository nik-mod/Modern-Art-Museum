begin;

create role forma_form_writer nologin noinherit;
grant forma_form_writer to current_user;
grant usage on schema public to forma_form_writer;
grant usage, create on schema forma_private to forma_form_writer;

create table forma_private.form_rate_buckets (
  scope text not null,
  bucket bytea not null,
  hits integer not null check (hits > 0),
  expires_at timestamptz not null,
  primary key (scope, bucket)
);
create index form_rate_buckets_expiry on forma_private.form_rate_buckets (expires_at);

create table forma_private.form_rate_salt (
  singleton boolean primary key default true check (singleton),
  salt uuid not null default gen_random_uuid()
);
insert into forma_private.form_rate_salt default values;

alter table forma_private.form_rate_buckets enable row level security;
alter table forma_private.form_rate_salt enable row level security;
revoke all on forma_private.form_rate_buckets, forma_private.form_rate_salt
  from public, anon, authenticated;
grant select, insert, update, delete on forma_private.form_rate_buckets to forma_form_writer;
grant select on forma_private.form_rate_salt to forma_form_writer;
create policy form_writer_buckets on forma_private.form_rate_buckets
  for all to forma_form_writer using (true) with check (true);
create policy form_writer_salt on forma_private.form_rate_salt
  for select to forma_form_writer using (true);

grant insert (id, email, visit_date, admission, quantity) on public.forma_ticket_requests to forma_form_writer;
grant insert (email) on public.forma_newsletter_subscriptions to forma_form_writer;
grant insert (id, email, name, topic, message) on public.forma_contact_enquiries to forma_form_writer;
create policy form_writer_tickets on public.forma_ticket_requests
  for insert to forma_form_writer with check (true);
create policy form_writer_newsletter on public.forma_newsletter_subscriptions
  for insert to forma_form_writer with check (true);
create policy form_writer_enquiries on public.forma_contact_enquiries
  for insert to forma_form_writer with check (true);

create function forma_private.normalise_form_email(raw_email text) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  email text := lower(btrim(raw_email));
begin
  if email is null or length(email) > 254
    or email !~ '^[^@[:space:][:cntrl:]]+@[^@[:space:][:cntrl:]]+$' then
    raise exception 'Check your details' using errcode = '22023';
  end if;
  return email;
end;
$$;

create function forma_private.take_form_slot(
  p_scope text, p_bucket bytea, p_max integer, p_window interval
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  requested_at timestamptz := clock_timestamp();
  expiry timestamptz;
begin
  insert into forma_private.form_rate_buckets as counters (scope, bucket, hits, expires_at)
  values (p_scope, p_bucket, 1, requested_at + p_window)
  on conflict (scope, bucket) do update set
    hits = case when counters.expires_at <= requested_at then 1 else counters.hits + 1 end,
    expires_at = case when counters.expires_at <= requested_at then excluded.expires_at else counters.expires_at end
  where counters.expires_at <= requested_at or counters.hits < p_max;

  if not found then
    select counters.expires_at into strict expiry
      from forma_private.form_rate_buckets as counters
      where scope = p_scope and bucket = p_bucket;
    raise sqlstate 'PGRST' using
      message = json_build_object('code', 'FORMA_RATE_LIMIT', 'message', 'Too many submissions')::text,
      detail = json_build_object(
        'status', 429,
        'headers', json_build_object('Retry-After', greatest(1, ceil(extract(epoch from expiry - clock_timestamp())))::text)
      )::text;
  end if;
end;
$$;

create function forma_private.guard_form(
  p_form text, p_email text, p_message text default null
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  headers jsonb := coalesce(nullif(current_setting('request.headers', true), '')::jsonb, '{}'::jsonb);
  client_ip text := headers->>'cf-connecting-ip';
  address inet;
  network_key text;
  bucket_salt text;
begin
  if nullif(headers->>'x-forma-honeypot', '') is not null then
    raise exception 'Check your details' using errcode = '22023';
  end if;

  select salt::text into strict bucket_salt from forma_private.form_rate_salt;
  -- This aggregate limit also applies when the hosted gateway supplies no IP.
  perform forma_private.take_form_slot(
    p_form || ':global', sha256(convert_to(bucket_salt || ':global', 'UTF8')), 120, interval '10 minutes'
  );

  -- Use the Cloudflare edge headers. Do not use a caller-supplied forwarding chain.
  if client_ip is not null and length(client_ip) <= 64 and strpos(client_ip, '/') = 0
    and pg_input_is_valid(client_ip, 'inet') then
    address := client_ip::inet;
    network_key := case when family(address) = 6 then network(set_masklen(address, 64))::text else host(address) end;
    perform forma_private.take_form_slot(
      p_form || ':network', sha256(convert_to(bucket_salt || ':network:' || network_key, 'UTF8')), 12, interval '10 minutes'
    );
  end if;

  perform forma_private.take_form_slot(
    p_form || ':email', sha256(convert_to(bucket_salt || ':email:' || p_email, 'UTF8')), 3, interval '1 hour'
  );

  if p_message is not null then
    perform forma_private.take_form_slot(
      'contact:message', sha256(convert_to(
        bucket_salt || ':message:' || regexp_replace(lower(p_message), '[[:space:]]+', ' ', 'g'), 'UTF8'
      )), 5, interval '1 hour'
    );
  end if;

  -- Reap a bounded batch of expired counters during normal traffic.
  delete from forma_private.form_rate_buckets as counters
  using (
    select scope, bucket from forma_private.form_rate_buckets
    where expires_at <= clock_timestamp()
    order by expires_at
    limit 32
    for update skip locked
  ) as expired
  where counters.scope = expired.scope and counters.bucket = expired.bucket;
end;
$$;

revoke all on function forma_private.normalise_form_email(text),
  forma_private.take_form_slot(text, bytea, integer, interval), forma_private.guard_form(text, text, text)
  from public, anon, authenticated;
grant execute on function forma_private.normalise_form_email(text),
  forma_private.take_form_slot(text, bytea, integer, interval), forma_private.guard_form(text, text, text)
  to forma_form_writer;

create or replace function forma_private.request_tickets(
  p_request_id uuid, p_email text, p_visit_date date, p_admission text, p_quantity integer
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  email text := forma_private.normalise_form_email(p_email);
begin
  if p_visit_date is null or not isfinite(p_visit_date)
    or p_visit_date < (now() at time zone 'Europe/Amsterdam')::date
    or p_request_id is null or p_admission is null or p_admission not in ('Adult', 'Student', 'Under 18')
    or p_quantity is null or p_quantity not between 1 and 8 then
    raise exception 'Check your booking details' using errcode = '22023';
  end if;

  perform forma_private.guard_form('tickets', email);
  insert into public.forma_ticket_requests (id, email, visit_date, admission, quantity)
  values (p_request_id, email, p_visit_date, p_admission, p_quantity)
  on conflict do nothing;
end;
$$;

create or replace function forma_private.subscribe(p_email text) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  email text := forma_private.normalise_form_email(p_email);
begin
  perform forma_private.guard_form('newsletter', email);
  insert into public.forma_newsletter_subscriptions (email)
  values (email)
  on conflict do nothing;
end;
$$;

create or replace function forma_private.send_enquiry(
  p_request_id uuid, p_email text, p_name text, p_topic text, p_message text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  email text := forma_private.normalise_form_email(p_email);
  cleaned_name text := regexp_replace(p_name, '^[[:space:]]+|[[:space:]]+$', '', 'g');
  cleaned_message text := regexp_replace(p_message, '^[[:space:]]+|[[:space:]]+$', '', 'g');
begin
  if p_request_id is null or p_topic is null or p_topic not in ('general', 'access', 'learning', 'press')
    or cleaned_name is null or length(cleaned_name) not between 1 and 120 or cleaned_name ~ '[[:cntrl:]]'
    or cleaned_message is null or length(cleaned_message) not between 1 and 4000
    or translate(cleaned_message, E'\r\n\t', '') ~ '[[:cntrl:]]' then
    raise exception 'Check your enquiry details' using errcode = '22023';
  end if;

  perform forma_private.guard_form('contact', email, cleaned_message);
  insert into public.forma_contact_enquiries (id, email, name, topic, message)
  values (p_request_id, email, cleaned_name, p_topic, cleaned_message)
  on conflict do nothing;
end;
$$;

alter function forma_private.request_tickets(uuid, text, date, text, integer) owner to forma_form_writer;
alter function forma_private.subscribe(text) owner to forma_form_writer;
alter function forma_private.send_enquiry(uuid, text, text, text, text) owner to forma_form_writer;
revoke create on schema forma_private from forma_form_writer;
revoke forma_form_writer from current_user;

commit;

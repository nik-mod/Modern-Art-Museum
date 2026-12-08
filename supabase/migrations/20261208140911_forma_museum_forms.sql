begin;

create schema forma_private;
revoke all on schema forma_private from public;
grant usage on schema forma_private to anon, authenticated;

create table public.forma_ticket_requests (
  id uuid primary key,
  email text not null check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  visit_date date not null,
  admission text not null check (admission in ('Adult', 'Student', 'Under 18')),
  quantity integer not null check (quantity between 1 and 8),
  total_cents integer generated always as (
    quantity * case admission when 'Adult' then 1600 when 'Student' then 900 else 0 end
  ) stored,
  created_at timestamptz not null default now()
);

create table public.forma_newsletter_subscriptions (
  email text primary key check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  subscribed_at timestamptz not null default now()
);

create table public.forma_contact_enquiries (
  id uuid primary key,
  email text not null check (length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+$'),
  name text not null check (length(name) between 1 and 120),
  topic text not null check (topic in ('general', 'access', 'learning', 'press')),
  message text not null check (length(message) between 1 and 4000),
  created_at timestamptz not null default now()
);

alter table public.forma_ticket_requests enable row level security;
alter table public.forma_newsletter_subscriptions enable row level security;
alter table public.forma_contact_enquiries enable row level security;

revoke all on public.forma_ticket_requests, public.forma_newsletter_subscriptions,
  public.forma_contact_enquiries from public, anon, authenticated;

create function forma_private.request_tickets(
  p_request_id uuid, p_email text, p_visit_date date, p_admission text, p_quantity integer
) returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_visit_date is null or not pg_catalog.isfinite(p_visit_date)
    or p_visit_date < (now() at time zone 'Europe/Amsterdam')::date then
    raise exception 'Choose a valid visit date' using errcode = '22023';
  end if;

  insert into public.forma_ticket_requests (id, email, visit_date, admission, quantity)
  values (p_request_id, lower(btrim(p_email)), p_visit_date, p_admission, p_quantity)
  on conflict (id) do nothing;
end;
$$;

create function forma_private.subscribe(p_email text) returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.forma_newsletter_subscriptions (email)
  values (lower(btrim(p_email)))
  on conflict (email) do nothing;
$$;

create function forma_private.send_enquiry(
  p_request_id uuid, p_email text, p_name text, p_topic text, p_message text
) returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.forma_contact_enquiries (id, email, name, topic, message)
  values (p_request_id, lower(btrim(p_email)), btrim(p_name), p_topic, btrim(p_message))
  on conflict (id) do nothing;
$$;

revoke all on function forma_private.request_tickets(uuid, text, date, text, integer),
  forma_private.subscribe(text), forma_private.send_enquiry(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function forma_private.request_tickets(uuid, text, date, text, integer),
  forma_private.subscribe(text), forma_private.send_enquiry(uuid, text, text, text, text)
  to anon, authenticated;

-- The Data API exposes only these invoker functions. Each calls a private,
-- insert-only function so visitors need no access to the submissions tables.
create function public.forma_request_tickets(
  p_request_id uuid, p_email text, p_visit_date date, p_admission text, p_quantity integer
) returns void
language sql
security invoker
set search_path = ''
return forma_private.request_tickets(p_request_id, p_email, p_visit_date, p_admission, p_quantity);

create function public.forma_subscribe(p_email text) returns void
language sql
security invoker
set search_path = ''
return forma_private.subscribe(p_email);

create function public.forma_send_enquiry(
  p_request_id uuid, p_email text, p_name text, p_topic text, p_message text
) returns void
language sql
security invoker
set search_path = ''
return forma_private.send_enquiry(p_request_id, p_email, p_name, p_topic, p_message);

revoke all on function public.forma_request_tickets(uuid, text, date, text, integer),
  public.forma_subscribe(text), public.forma_send_enquiry(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.forma_request_tickets(uuid, text, date, text, integer),
  public.forma_subscribe(text), public.forma_send_enquiry(uuid, text, text, text, text)
  to anon, authenticated;

commit;

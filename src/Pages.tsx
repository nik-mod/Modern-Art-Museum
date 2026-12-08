import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArtImage } from './ArtImage';
import { admissions, artwork, collection, events, exhibitions, museum } from './content';
import type { Artwork } from './content';
import { emailLimit, formTrapField, useMuseumForm } from './museumForms';
import './pages.css';

function Arrow({ direction = 'right' }: { direction?: 'right' | 'left' | 'diagonal' }) {
  const path = {
    right: 'M2 8h11m-5-5 5 5-5 5',
    left: 'M14 8H3m5-5L3 8l5 5',
    diagonal: 'M3 13 13 3M5 3h8v8',
  }[direction];
  return <svg className="page-arrow" viewBox="0 0 16 16" aria-hidden="true"><path d={path} /></svg>;
}

function Masthead({ title, label, description }: { title: ReactNode; label: string; description: string }) {
  return (
    <div className="page-masthead page-wrap">
      <p className="eyebrow" data-reveal>{label}</p>
      <h1 data-reveal>{title}</h1>
      <p className="page-masthead__copy" data-reveal>{description}</p>
    </div>
  );
}

function ImageCredit({ art }: { art: Artwork }) {
  return (
    <figcaption className="page-image-credit">
      <span>{art.artist}, <cite>{art.title}</cite>, {art.date}</span>
      <a href={art.source} target="_blank" rel="noreferrer">{art.credit} <Arrow direction="diagonal" /></a>
    </figcaption>
  );
}

function ArtworkFigure({ art, className = '' }: { art: Artwork; className?: string }) {
  return (
    <figure className={`page-figure ${className}`}>
      <div className="page-art-frame"><ArtImage art={art} sizes="(max-width: 640px) 92vw, 60vw" reveal /></div>
      <ImageCredit art={art} />
    </figure>
  );
}

export function Exhibitions() {
  return (
    <div className="inner-page exhibitions-page">
      <Masthead title={<>Exhibitions<span>.</span></>} label="Programme / 2026–27" description="Three exhibitions on the nature of attention, from Vermeer’s painted gaze to Redon’s closed eyes." />
      <div className="page-wrap exhibition-index">
        {exhibitions.map((exhibition, index) => (
          <article className="exhibition-index__entry" key={exhibition.slug}>
            <div className="exhibition-index__status eyebrow" data-reveal>
              <span>0{index + 1}</span><span>{exhibition.period}</span>
            </div>
            <Link className="exhibition-index__image page-art-frame" to={`/exhibitions/${exhibition.slug}`} aria-label={`View ${exhibition.title}`}>
              <ArtImage art={exhibition.art} sizes="(max-width: 640px) 92vw, 45vw" priority={index === 0} reveal />
            </Link>
            <div className="exhibition-index__text" data-reveal>
              <p className="eyebrow">{exhibition.artist} / {exhibition.gallery}</p>
              <h2>{exhibition.title}</h2>
              <p className="exhibition-index__dates">{exhibition.dates}</p>
              <p>{exhibition.description}</p>
              <Link className="text-link page-link" to={`/exhibitions/${exhibition.slug}`}>View exhibition <Arrow /></Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ExhibitionDetail() {
  const { slug } = useParams();
  const index = exhibitions.findIndex((exhibition) => exhibition.slug === slug);
  const exhibition = exhibitions[index];

  if (!exhibition) {
    return (
      <div className="inner-page empty-exhibition">
        <Masthead title="Exhibition unavailable" label="Programme" description="Browse the current season to find an exhibition." />
        <div className="page-wrap"><Link className="text-link page-link" to="/exhibitions">All exhibitions <Arrow /></Link></div>
      </div>
    );
  }

  const next = exhibitions[(index + 1) % exhibitions.length];
  return (
    <div className="inner-page exhibition-detail">
      <div className="page-wrap detail-intro">
        <Link className="text-link page-link detail-intro__back" to="/exhibitions"><Arrow direction="left" /> All exhibitions</Link>
        <div className="detail-intro__title">
          <p className="eyebrow" data-reveal>{exhibition.artist} / {exhibition.period}</p>
          <h1 data-reveal>{exhibition.title}<span>.</span></h1>
        </div>
        <dl className="detail-facts" data-reveal>
          <div><dt>Dates</dt><dd>{exhibition.dates}</dd></div>
          <div><dt>Location</dt><dd>{exhibition.gallery}</dd></div>
        </dl>
      </div>
      <div id="exhibition-art" className={`detail-art detail-art--${exhibition.slug}`}>
        <ArtworkFigure art={exhibition.art} className="page-wrap" />
      </div>
      <section className="page-wrap detail-essay" aria-labelledby="detail-essay-title">
        <h2 id="detail-essay-title" className="eyebrow">About the exhibition</h2>
        <div>
          <p className="detail-essay__lead" data-reveal>{exhibition.description}</p>
          <div className="detail-essay__body" data-reveal>{exhibition.essay.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
          <Link className="text-link page-link" to="/visit">Plan your visit <Arrow /></Link>
        </div>
      </section>
      <Link className="detail-next" to={`/exhibitions/${next.slug}`}>
        <div className="page-wrap"><span className="eyebrow">Next exhibition</span><span className="detail-next__title">{next.title} <Arrow /></span></div>
      </Link>
    </div>
  );
}

function ArtworkDialog({ art, onClose }: { art: Artwork; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
  }, []);

  return (
    <dialog className="artwork-dialog" ref={dialog} onClose={onClose} aria-labelledby="artwork-dialog-title" data-lenis-prevent>
      <div className="artwork-dialog__layout">
        <button className="artwork-dialog__close text-link" type="button" autoFocus onClick={() => dialog.current?.close()}>Close <span aria-hidden="true">×</span></button>
        <ArtImage art={art} sizes="(max-width: 640px) 86vw, 50vw" priority />
        <div className="artwork-dialog__copy">
          <p className="eyebrow">{art.kind} / {art.date}</p>
          <h2 id="artwork-dialog-title">{art.title}</h2>
          <p>{art.artist}</p>
          <a className="text-link page-link" href={art.source} target="_blank" rel="noreferrer">Source and credit <Arrow direction="diagonal" /></a>
          <p className="artwork-dialog__credit">{art.credit}</p>
        </div>
      </div>
    </dialog>
  );
}

const collectionFilters = [
  { label: 'All works', value: 'all' },
  { label: 'Paintings', value: 'Painting' },
  { label: 'Prints', value: 'Print' },
];

export function Collection() {
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState<Artwork | null>(null);
  const visibleWorks = collection.filter((work) => filter === 'all' || work.kind === filter);

  return (
    <div className="inner-page collection-page">
      <Masthead title={<>The <i>Collection</i><span>.</span></>} label="Collection / Selected works" description="Look across centuries through a selection of paintings and prints. Open a work to see its full image and collection credit." />
      <section className="page-wrap collection-catalogue" aria-label="Explore selected works">
        <div className="collection-catalogue__toolbar">
          <div className="collection-catalogue__filters" role="group" aria-label="Filter by medium">
            {collectionFilters.map(({ label, value }) => (
              <button type="button" key={value} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
            ))}
          </div>
          <p className="eyebrow" aria-live="polite">{visibleWorks.length} {visibleWorks.length === 1 ? 'work' : 'works'}</p>
        </div>
        <ul className="collection-catalogue__works" key={filter}>
          {visibleWorks.map((work) => (
            <li className="collection-catalogue__work" key={work.title}>
              <button type="button" aria-haspopup="dialog" onClick={() => setSelected(work)}>
                <span className="collection-catalogue__image page-art-frame"><ArtImage art={work} sizes="(max-width: 640px) 92vw, 32vw" /></span>
                <span className="collection-catalogue__label"><span><strong>{work.title}</strong><span>{work.artist} · {work.date}</span></span><Arrow direction="diagonal" /></span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      {selected && <ArtworkDialog art={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

export function About() {
  return (
    <div className="inner-page about-page">
      <Masthead title={<>A place to <br /><i>look again.</i></>} label="About / FORMA" description="FORMA is built around the idea that art needs room and people need time to look closely." />
      <section className="page-wrap about-spread" aria-labelledby="about-intro-title">
        <ArtworkFigure art={artwork.architecture} />
        <div className="about-spread__text" data-reveal>
          <p className="eyebrow">The museum</p>
          <h2 id="about-intro-title">The room is part of the work.</h2>
          <p>A route through a gallery changes what comes into focus. A pause between pictures allows one work to stay with you before the next comes into view. These things are as much a part of an exhibition as the objects themselves.</p>
          <p>Our programme starts with close observation. A painter working in seventeenth-century Delft can open a question that matters to someone making work in Amsterdam today.</p>
        </div>
      </section>
      <section className="about-manifesto" aria-labelledby="about-manifesto-title">
        <div className="page-wrap">
          <p className="eyebrow" data-reveal>Our approach</p>
          <h2 id="about-manifesto-title" data-reveal>Art rewards the second look.</h2>
          <div data-reveal><p>Come back to a picture after you have seen the room next door. The color you barely noticed may be the one holding the whole image together.</p><Link to="/collection" className="text-link page-link">Explore the collection <Arrow /></Link></div>
        </div>
      </section>
    </div>
  );
}

const visitorQuestions = [
  { title: 'Step-free access', answer: 'The visitor plan includes a step-free entrance, lift access to all gallery levels, and an accessible toilet on the ground floor.' },
  { title: 'Quiet visits and seating', answer: 'Morning visits are planned as the quieter part of the day. Seating is available in each gallery.' },
  { title: 'Companions and assistance dogs', answer: 'An essential companion is admitted free. Assistance dogs are welcome in all public areas.' },
];

export function Visit({ onTickets }: { onTickets: () => void }) {
  return (
    <div className="inner-page visit-page">
      <h1 className="page-wrap service-title display">Plan your <em>visit.</em></h1>
      <section className="page-wrap visit-ledger" aria-label="Opening hours, admission and directions">
        <div data-reveal>
          <h2 className="eyebrow">Opening hours</h2><p className="visit-ledger__big">10:00–18:00</p><p>Daily · Last admission at 17:30</p>
        </div>
        <div data-reveal>
          <h2 className="eyebrow">Admission</h2>
          <dl className="visit-prices">{admissions.map(({ name, price }) => <div key={name}><dt>{name}</dt><dd>{price ? `€${price}` : 'Free'}</dd></div>)}</dl>
          <button type="button" className="visit-ticket" onClick={onTickets}>Request tickets <Arrow /></button>
          <p className="visit-demo">Ticket requests are subject to confirmation.</p>
        </div>
        <div data-reveal>
          <h2 className="eyebrow">Directions</h2><address>{museum.address}<br />{museum.postcode}</address>
          <a className="text-link page-link" href={museum.maps} target="_blank" rel="noreferrer">Open neighbourhood map <Arrow direction="diagonal" /></a>
        </div>
      </section>
      <section className="page-wrap visit-access" aria-labelledby="visit-access-title">
        <h2 id="visit-access-title" data-reveal>Accessibility</h2>
        <div data-reveal>
          {visitorQuestions.map(({ title, answer }) => <details key={title}><summary>{title}<span aria-hidden="true"></span></summary><p>{answer}</p></details>)}
        </div>
      </section>
      <section className="page-wrap visit-events" id="events" aria-labelledby="visit-events-title">
        <h2 id="visit-events-title" data-reveal>Upcoming events</h2>
        <ul>
          {events.map((event) => (
            <li key={event.title} data-reveal>
              <time dateTime={event.date}><strong>{event.day}</strong><span className="eyebrow">{event.month}</span></time>
              <div><h3>{event.title}</h3><p>{event.description}</p></div>
              <p className="visit-events__meta"><span>{event.type}</span><span>{event.time} / {event.location}</span></p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function Contact() {
  const enquiry = useMuseumForm();

  async function sendEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = new FormData(form);
    const saved = await enquiry.submit('forma_send_enquiry', {
      p_name: String(details.get('name')).trim(),
      p_email: String(details.get('email')).trim().toLowerCase(),
      p_topic: String(details.get('topic')),
      p_message: String(details.get('message')).trim(),
    }, details, 'Your enquiry has been received.');
    if (saved) form.reset();
  }

  return (
    <div className="inner-page contact-page">
      <h1 className="page-wrap service-title display">Contact.</h1>
      <div className="page-wrap contact-spread">
        <form className="contact-form" method="post" onSubmit={sendEnquiry} onChange={enquiry.clearMessage} aria-busy={enquiry.pending}>
          <input hidden tabIndex={-1} autoComplete="off" name={formTrapField} />
          <label>Enquiry topic<select name="topic" defaultValue="general" disabled={!enquiry.ready || enquiry.pending}><option value="general">General enquiry</option><option value="access">Access and visiting</option><option value="learning">School and group visits</option><option value="press">Press and images</option></select></label>
          <div className="contact-form__identity">
            <label>Name<input required name="name" autoComplete="name" maxLength={120} disabled={!enquiry.ready || enquiry.pending} /></label>
            <label>Email<input required name="email" type="email" autoComplete="email" maxLength={emailLimit} disabled={!enquiry.ready || enquiry.pending} /></label>
          </div>
          <label>Message<textarea required name="message" rows={5} maxLength={4000} disabled={!enquiry.ready || enquiry.pending} /></label>
          <button className="text-link page-link" type="submit" disabled={!enquiry.ready || enquiry.pending}>{enquiry.pending ? 'Sending enquiry…' : 'Send enquiry'} <Arrow /></button>
          <p className="contact-form__status" role="status">{enquiry.message}</p>
          <noscript>Enable JavaScript to send an enquiry.</noscript>
        </form>
        <aside data-reveal>
          <h2>General enquiries</h2><p>{museum.email}</p>
          <h2>Location</h2><address>{museum.address}<br />{museum.postcode}</address>
          <Link className="text-link page-link" to="/visit">Visitor information <Arrow /></Link>
        </aside>
      </div>
    </div>
  );
}

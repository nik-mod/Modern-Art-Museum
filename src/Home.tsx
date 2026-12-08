import { Link } from 'react-router-dom'
import { ArtImage } from './ArtImage'
import { CollectionRail } from './CollectionRail'
import { artwork, events, exhibitions, heroPortrait, monetBrushwork, museum } from './content'
import { Aperture, Arrow, Plus } from './ui'

export function Home({ onTickets }: { onTickets: () => void }) {
  return (
    <>
      <div className="hero-scroll">
        <div className="hero-pin"><Hero onTickets={onTickets} /></div>
      </div>
      <section className="home-intro home-gutter" aria-labelledby="intro-title">
        <p className="eyebrow intro-index">A museum for the curious<br />Amsterdam, Netherlands</p>
        <h2 id="intro-title" className="display intro-title" data-reveal>There is more<br /> <em>to see.</em></h2>
        <div className="intro-copy" data-reveal>
          <p>FORMA brings together works from different centuries to ask what they can teach us about seeing today. Come for a painting you know by heart. Leave remembering something you almost missed.</p>
          <Link className="text-link" to="/about">About the museum <Arrow diagonal /></Link>
        </div>
      </section>
      <section className="home-exhibitions home-gutter" aria-labelledby="exhibitions-title">
        <div className="section-heading">
          <h2 id="exhibitions-title" className="display" data-reveal>Exhibitions</h2>
          <Link className="text-link" to="/exhibitions">See all exhibitions <Arrow diagonal /></Link>
        </div>
        <div className="exhibition-pair">
          {exhibitions.slice(1).map((item) => (
            <article key={item.slug} className={'home-exhibit home-exhibit--' + item.slug}>
              <Link className="exhibit-image artwork-link" data-image to={`/exhibitions/${item.slug}`} aria-label={`View ${item.title}`}>
                <ArtImage art={item.art} sizes={item.slug === 'water-and-light' ? '(max-width: 640px) 92vw, 48vw' : '(max-width: 640px) 75vw, 30vw'} />
                <span className="artwork-arrow"><Arrow diagonal /></span>
              </Link>
              <div className="exhibit-meta eyebrow"><span>{item.period}</span><span>{item.dates}</span></div>
              <h3 className="display"><Link to={`/exhibitions/${item.slug}`}>{item.title}</Link></h3>
              <p className="exhibit-artist">{item.artist}</p>
              <p className="exhibit-note">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="feature" aria-labelledby="feature-title">
        <div className="feature-room home-gutter">
          <div className="feature-copy">
            <h2 id="feature-title" className="display"><span><span>How Monet</span></span><span><span><em>paints water.</em></span></span></h2>
            <p>Start with the short strokes of pink on the lilies. Then follow the longer blue-green strokes between them. That shift in brushwork separates the floating flowers from the sky reflected in the pond.</p>
            <Link className="text-link" to="/exhibitions/water-and-light#exhibition-art">See the full painting <Arrow diagonal /></Link>
          </div>
          <figure className="feature-figure">
            <div className="feature-frame">
              <div className="feature-art"><ArtImage art={monetBrushwork} sizes="(max-width: 760px) 88vw, 52vw" /></div>
            </div>
            <figcaption className="feature-credit">Claude Monet · <i>Water Lilies</i>, 1906, detail</figcaption>
          </figure>
        </div>
      </section>
      {/* Keep the pinned gallery inside a wrapper that React can remove on navigation. */}
      <div><CollectionRail /></div>
      <section className="home-philosophy home-gutter" aria-labelledby="philosophy-title">
        <figure className="philosophy-image" data-image>
          <ArtImage art={artwork.architecture} sizes="(max-width: 640px) 92vw, 45vw" />
          <figcaption className="eyebrow">{artwork.architecture.title}</figcaption>
        </figure>
        <div className="philosophy-copy" data-reveal>
          <h2 id="philosophy-title" className="display">The pleasure<br />of <em>paying<br />attention.</em></h2>
          <p>We believe a museum can make time for what the rest of the day rushes past. Each room is a chance to pause, return, and look again.</p>
          <Link className="text-link" to="/about">Read our approach <Arrow diagonal /></Link>
        </div>
      </section>
      <section id="programme" className="home-events home-gutter" aria-labelledby="events-title">
        <div className="section-heading">
          <h2 id="events-title" className="display" data-reveal>What’s on</h2>
          <span className="eyebrow">Winter programme · 2026–27</span>
        </div>
        <div className="events-list">
          {events.map((event) => (
            <details key={event.date} data-reveal>
              <summary>
                <time dateTime={event.date}><strong>{event.day}</strong><span className="eyebrow">{event.month}</span></time>
                <span className="event-title">{event.title}</span>
                <span className="eyebrow event-type">{event.type}</span>
                <span className="event-expand"><Plus /></span>
              </summary>
              <div className="event-content"><p>{event.description}</p><p className="eyebrow">{event.time} · {event.location}</p></div>
            </details>
          ))}
        </div>
      </section>
      <section className="home-visit home-gutter" aria-labelledby="visit-title">
        <div data-reveal>
          <h2 id="visit-title" className="display">See you<br /> <em>at Forma.</em></h2>
          <Link className="text-link" to="/visit">Plan your visit <Arrow diagonal /></Link>
        </div>
        <div className="visit-facts" data-reveal>
          <div><span className="eyebrow">Find us</span><p>{museum.address}<br />{museum.postcode}</p></div>
          <div><span className="eyebrow">Opening hours</span><p>{museum.hours}</p></div>
          <button className="solid-link" type="button" onClick={onTickets}>Find tickets <Arrow diagonal /></button>
        </div>
      </section>
    </>
  )
}

function Hero({ onTickets }: { onTickets: () => void }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-masthead eyebrow">
        <span>Museum of Modern Art</span><span>Amsterdam</span><span>Winter 2026–27</span>
      </div>
      <div className="hero-stage">
        <div className="hero-ink hero-ink--top" aria-hidden="true">
          <div className="hero-plane" data-hero-pointer="5">
            <span className="hero-mask hero-mask--art"><span className="hero-letter">ART</span></span>
          </div>
        </div>
        <figure className="hero-portrait">
          <div data-hero-pointer="11">
            <div className="hero-portrait-mask">
              <ArtImage art={heroPortrait} sizes="(max-width: 640px) calc(62vw - 21px), (max-width: 959px) 44vw, min(43vw, 89svh, 960px)" priority />
            </div>
          </div>
        </figure>
        <div className="hero-ink hero-ink--front" aria-hidden="true">
          <div className="hero-plane hero-the-scroll">
            <div className="hero-plane" data-hero-pointer="4">
              <span className="hero-mask hero-mask--the"><span className="hero-letter">THE</span></span>
            </div>
          </div>
          <div className="hero-plane hero-looking-scroll">
            <div className="hero-plane" data-hero-pointer="6">
              <div className="hero-phrase">
                <span className="hero-script"><span>o</span><span>f</span></span>
                <span className="hero-mask hero-mask--looking"><span className="hero-letter">LOOKING</span></span>
              </div>
            </div>
          </div>
        </div>
        <div className="hero-aside">
          <div data-hero-pointer="2">
            <Aperture />
            <p>A single look can hold an entire room. Step into an exhibition about the painted gaze and the art of paying attention.</p>
            <div className="hero-hours eyebrow"><span>Open daily</span><span>10:00 — 18:00</span></div>
          </div>
        </div>
        <div className="hero-ticket-wrap">
          <div className="hero-ticket-reveal">
            <button type="button" className="hero-ticket" onClick={onTickets}>
              <span className="ticket-label eyebrow">Get tickets <Arrow diagonal /></span>
              <span className="ticket-picture">
                <span className="ticket-image-mask"><img src="/art/ticket.webp" alt="" width="180" height="196" decoding="async" fetchPriority="low" /></span>
              </span>
            </button>
          </div>
        </div>
        <h1 className="sr-only" id="hero-title">The Art of Looking</h1>
      </div>
      <div className="hero-colophon eyebrow">
        <Link to="/exhibitions/the-art-of-looking" className="hero-exhibit-link"><span>On view</span><span>The Art of Looking</span><Arrow diagonal /></Link>
        <p>Johannes Vermeer, <i>Girl with a Pearl Earring</i>, c. 1665</p>
        <span className="hero-date">12.11.26 — 14.03.27</span>
      </div>
    </section>
  )
}

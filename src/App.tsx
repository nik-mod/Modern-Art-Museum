import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigationType } from 'react-router-dom'
import { Home } from './Home'
import { About, Collection, Contact, ExhibitionDetail, Exhibitions, Visit } from './Pages'
import { admissions, museum } from './content'
import { Arrow, Plus, Wordmark } from './ui'
import { getPageTitle, navigation } from './site'
import { SiteHeader } from './SiteHeader'
import { useMotion } from './useMotion'
import { emailLimit, formTrapField, useMuseumForm } from './museumForms'

type Panel = 'menu' | 'tickets'

export function App() {
  const location = useLocation()
  const navigationType = useNavigationType()
  const [panel, setPanel] = useState<Panel | null>(null)
  const app = useRef<HTMLDivElement>(null)
  const main = useRef<HTMLElement>(null)
  const curtain = useRef<HTMLDivElement>(null)
  const previous = useRef(location.pathname)
  const historyPositions = useRef(new Map<string, number>())
  const lenis = useMotion(app, location.pathname, Boolean(panel))
  const scroller = useRef(lenis)
  scroller.current = lenis
  const onTickets = () => setPanel('tickets')

  useLayoutEffect(() => {
    const routeChanged = previous.current !== location.pathname
    const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    previous.current = location.pathname
    const shouldSyncPosition = routeChanged || Boolean(location.hash)
      || (location.pathname === '/' && navigationType !== 'POP')
    const restored = navigationType === 'POP' ? historyPositions.current.get(location.key) ?? 0 : 0
    const syncPosition = () => {
      const target = location.hash ? document.getElementById(location.hash.slice(1)) : null
      const top = target
        ? target.getBoundingClientRect().top + window.scrollY
          - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
          - (parseFloat(getComputedStyle(target).scrollMarginTop) || 0)
        : restored
      if (scroller.current) {
        scroller.current.resize()
        scroller.current.scrollTo(top, { immediate: true, force: true })
      } else window.scrollTo(0, top)
    }
    if (shouldSyncPosition) syncPosition()
    const frame = requestAnimationFrame(() => {
      if (shouldSyncPosition) syncPosition()
      if (routeChanged) main.current?.focus({ preventScroll: true })
    })

    if (routeChanged && !isReduced) curtain.current?.setAttribute('data-active', '')
    const recordScroll = () => historyPositions.current.set(location.key, window.scrollY)
    window.addEventListener('scroll', recordScroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      curtain.current?.removeAttribute('data-active')
      window.removeEventListener('scroll', recordScroll)
    }
  }, [location.key, location.pathname, location.hash, navigationType])

  useEffect(() => {
    document.title = getPageTitle(location.pathname)
  }, [location.pathname])

  useEffect(() => {
    const previousRestoration = history.scrollRestoration
    history.scrollRestoration = 'manual'
    return () => { history.scrollRestoration = previousRestoration }
  }, [])

  return (
    <div className="app" ref={app}>
      <a href="#content" className="skip-link">Skip to content</a>
      <SiteHeader menuOpen={panel === 'menu'} onMenu={() => setPanel('menu')} onTickets={onTickets} />
      <main id="content" ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home onTickets={onTickets} />} />
          <Route path="/exhibitions" element={<Exhibitions />} />
          <Route path="/exhibitions/:slug" element={<ExhibitionDetail />} />
          <Route path="/collection" element={<Collection />} />
          <Route path="/about" element={<About />} />
          <Route path="/visit" element={<Visit onTickets={onTickets} />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<section className="not-found home-gutter"><h1 className="display">Page not found.</h1><Link className="text-link" to="/">Return to Forma <Arrow /></Link></section>} />
        </Routes>
      </main>
      <Footer onTop={() => lenis ? lenis.scrollTo(0) : window.scrollTo(0, 0)} />
      <div className="page-curtain" aria-hidden="true" ref={curtain} onAnimationEnd={(event) => event.currentTarget.removeAttribute('data-active')} />
      <Modal id="museum-menu" className="museum-menu" label="Museum navigation" open={panel === 'menu'} onClose={() => setPanel(null)}>
        <div className="menu-bar">
          <button type="button" className="header-control eyebrow close-control" onClick={() => setPanel(null)}><Plus /> Close</button>
          <Link to="/" className="header-brand" aria-label="Forma home" onClick={() => setPanel(null)}><Wordmark /></Link>
          <button type="button" className="header-control header-tickets eyebrow" onClick={onTickets}>Tickets <Arrow diagonal /></button>
        </div>
        <nav className="menu-nav" aria-label="Museum">
          {navigation.map(({ path, label }) => <NavLink key={path} to={path} onClick={() => setPanel(null)} className="menu-link"><span>{label}</span><Arrow diagonal /></NavLink>)}
        </nav>
        <div className="menu-caption eyebrow"><span>{museum.address}, Amsterdam</span><span>{museum.hours}</span></div>
      </Modal>
      <Modal id="museum-tickets" className="ticket-dialog" label="Plan your admission" open={panel === 'tickets'} onClose={() => setPanel(null)}>
        <TicketForm />
        <button className="dialog-close close-control" type="button" aria-label="Close tickets" onClick={() => setPanel(null)}><Plus /></button>
      </Modal>
    </div>
  )
}

function Modal({ id, className, label, open, onClose, children }: { id: string; className: string; label: string; open: boolean; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)

  useLayoutEffect(() => {
    const element = dialog.current!
    if (!open) {
      if (element.open) element.close()
      return
    }
    element.showModal()
  }, [open])

  return (
    <dialog id={id} ref={dialog} className={className} aria-label={label} data-lenis-prevent
      onCancel={(event) => { event.preventDefault(); onClose() }}
      onClick={(event) => { if (event.target === event.currentTarget && id === 'museum-tickets') onClose() }}>
      {open && children}
    </dialog>
  )
}

function TicketForm() {
  const [quantity, setQuantity] = useState(1)
  const [category, setCategory] = useState(admissions[0].name)
  const request = useMuseumForm()
  const minimumDate = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Amsterdam' })
  const price = admissions.find((ticket) => ticket.name === category)?.price ?? 0

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const details = new FormData(event.currentTarget)
    void request.submit('forma_request_tickets', {
      p_visit_date: String(details.get('date')),
      p_email: String(details.get('email')).trim().toLowerCase(),
      p_admission: category,
      p_quantity: quantity,
    }, details, 'Your ticket request has been received. Your visit is pending confirmation.')
  }

  return (
    <div className="ticket-dialog-inner">
      <h2 className="display">Museum<br /><em>admission.</em></h2>
      <p>Request a visit to Forma. Payment and ticket issuance are separate.</p>
      <form method="post" onSubmit={submit} onChange={request.clearMessage} aria-busy={request.pending}>
        <input hidden tabIndex={-1} autoComplete="off" name={formTrapField} />
        <label>Visit date<input type="date" min={minimumDate} name="date" required disabled={!request.ready || request.pending} /></label>
        <label>Email<input type="email" name="email" autoComplete="email" maxLength={emailLimit} required disabled={!request.ready || request.pending} /></label>
        <div className="ticket-fields">
          <label>Admission<select value={category} disabled={!request.ready || request.pending} onChange={(event) => setCategory(event.target.value)}>{admissions.map((ticket) => <option key={ticket.name}>{ticket.name}</option>)}</select></label>
          <label>Quantity<select value={quantity} disabled={!request.ready || request.pending} onChange={(event) => setQuantity(Number(event.target.value))}>{Array.from({ length: 8 }, (_, i) => i + 1).map((number) => <option key={number}>{number}</option>)}</select></label>
        </div>
        <button className="solid-link" type="submit" disabled={!request.ready || request.pending}>{request.pending ? 'Sending request…' : `Request tickets · €${quantity * price}`} <Arrow /></button>
      </form>
      <output role="status">{request.message}</output>
    </div>
  )
}

function Footer({ onTop }: { onTop: () => void }) {
  const newsletter = useMuseumForm()

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const details = new FormData(form)
    const email = String(details.get('email')).trim().toLowerCase()
    if (await newsletter.submit('forma_subscribe', { p_email: email }, details, 'You’re on the Museum Letters list.')) form.reset()
  }

  return (
    <footer className="footer home-gutter">
      <div className="footer-grid">
        <div><h2 className="eyebrow">Visit Forma</h2><p>{museum.address}<br />{museum.postcode}<br />{museum.hours}</p><Link to="/contact">Get in touch</Link></div>
        <nav aria-label="Explore Forma"><h2 className="eyebrow">Explore</h2>{navigation.map(({ path, label }) => <Link to={path} key={path}>{label}</Link>)}</nav>
        <div><h2 className="eyebrow">From the galleries</h2><a href="https://www.instagram.com/artinstitutechi/">Art Institute on Instagram <Arrow diagonal /></a><a href="https://www.youtube.com/@metmuseum">The Met on YouTube <Arrow diagonal /></a></div>
        <form className="newsletter" method="post" onSubmit={subscribe} onChange={newsletter.clearMessage} aria-busy={newsletter.pending}>
          <input hidden tabIndex={-1} autoComplete="off" name={formTrapField} />
          <label className="eyebrow" htmlFor="footer-email">Museum letters</label>
          <div className="newsletter-field"><input id="footer-email" type="email" name="email" autoComplete="email" maxLength={emailLimit} placeholder="Email address" required disabled={!newsletter.ready || newsletter.pending} /><button type="submit" aria-label="Subscribe to Museum Letters" disabled={!newsletter.ready || newsletter.pending}><Arrow /></button></div>
          <p role="status">{newsletter.pending ? 'Subscribing…' : newsletter.message}</p>
          <noscript>Enable JavaScript to subscribe to Museum Letters.</noscript>
        </form>
      </div>
      <div className="footer-mark" data-footer-mark><Wordmark /></div>
      <div className="footer-base eyebrow"><span>© 2026 Forma · A fictional museum project</span><button type="button" onClick={onTop}>Back to top <Arrow diagonal /></button></div>
    </footer>
  )
}

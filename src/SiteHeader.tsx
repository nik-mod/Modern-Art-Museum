import { Link, NavLink } from 'react-router-dom'
import { Arrow, Plus, Wordmark } from './ui'

export function SiteHeader({ menuOpen, onMenu, onTickets }: {
  menuOpen: boolean
  onMenu: () => void
  onTickets: () => void
}) {
  return (
    <header className="site-header">
      <nav className="site-header-inner" aria-label="Main navigation">
        <div className="header-start">
          <button type="button" className="header-control eyebrow" aria-expanded={menuOpen} aria-controls="museum-menu" onClick={onMenu}>
            <Plus /><span>Menu</span>
          </button>
          <NavLink className="header-control header-link eyebrow" to="/exhibitions">Exhibitions</NavLink>
        </div>
        <Link className="header-brand" to="/" aria-label="Forma home"><Wordmark /></Link>
        <div className="header-end">
          <NavLink className="header-control header-link header-visit eyebrow" to="/visit">Visit</NavLink>
          <button type="button" className="header-control header-tickets eyebrow" aria-haspopup="dialog" onClick={onTickets}>Tickets <Arrow diagonal /></button>
        </div>
      </nav>
    </header>
  )
}

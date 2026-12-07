import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './style.css'
import { App } from './App'

const root = document.getElementById('root')!
const path = window.location.pathname.replace(/\/$/, '') || '/'
const app = (
  <BrowserRouter>
    <App />
  </BrowserRouter>
)

if (root.dataset.path === path) hydrateRoot(root, app)
else createRoot(root).render(app)

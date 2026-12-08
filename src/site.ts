import { exhibitions } from './content.ts'

export const navigation = [
  { path: '/exhibitions', label: 'Exhibitions' },
  { path: '/collection', label: 'Collection' },
  { path: '/about', label: 'About' },
  { path: '/visit', label: 'Visit' },
  { path: '/contact', label: 'Contact' },
]

export const pagePaths = ['/', ...navigation.map(({ path }) => path), ...exhibitions.map(({ slug }) => `/exhibitions/${slug}`)]

export function getPageTitle(pathname: string) {
  const path = pathname.replace(/\/$/, '') || '/'
  const exhibition = exhibitions.find(({ slug }) => path === `/exhibitions/${slug}`)
  const destination = navigation.find((route) => path === route.path)
  const label = exhibition?.title ?? destination?.label
  if (label) return `${label} — FORMA`
  return path === '/' ? 'FORMA — Museum of Modern Art' : 'Page not found — FORMA'
}

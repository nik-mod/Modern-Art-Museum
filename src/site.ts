import { exhibitions } from './content'

export const navigation = [
  { path: '/exhibitions', label: 'Exhibitions' },
  { path: '/collection', label: 'Collection' },
  { path: '/about', label: 'About' },
  { path: '/visit', label: 'Visit' },
  { path: '/contact', label: 'Contact' },
]

export const pagePaths = ['/', ...navigation.map(({ path }) => path), ...exhibitions.map(({ slug }) => `/exhibitions/${slug}`)]

export function getPageTitle(pathname: string) {
  const path = pathname.replace(/\/$/, '')
  const exhibition = exhibitions.find(({ slug }) => path === `/exhibitions/${slug}`)
  const destination = navigation.find((route) => path === route.path)
  const label = exhibition?.title ?? destination?.label
  return label ? `${label} — FORMA` : 'FORMA — Museum of Modern Art'
}

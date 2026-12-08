import { readFile, readdir } from 'node:fs/promises'

const securityHeaders = Object.fromEntries(
  (await readFile('dist/_headers', 'utf8')).split('\n')
    .filter((line) => line.startsWith('  '))
    .map((line) => {
      const separator = line.indexOf(': ')
      return [line.slice(2, separator), line.slice(separator + 2)]
    }),
)

const files = await readdir('dist', { recursive: true })
const pages = files.map((file) => file.replaceAll('\\', '/'))
  .filter((file) => /^[a-z0-9/-]+\/index\.html$/.test(file))
  .map((file) => file.slice(0, -'index.html'.length))

if (!securityHeaders['Content-Security-Policy'] || !securityHeaders['Strict-Transport-Security'] || !pages.length) {
  throw new Error('Build the Forma site before generating Vercel routing.')
}

const routes = [
  { src: '/(.*)', headers: securityHeaders, continue: true },
  { src: '/assets/[^/]+\\.(?:js|css|woff2)', headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true },
  { src: '/', dest: '/index.html' },
  ...pages.flatMap((path) => [
    { src: `/${path.slice(0, -1)}`, headers: { Location: `/${path}` }, status: 308 },
    { src: `/${path}`, dest: `/${path}index.html` },
  ]),
  { handle: 'filesystem' },
  { src: '/(.*)', dest: '/404.html', status: 404, headers: { 'Cache-Control': 'no-store' } },
]

process.stdout.write(JSON.stringify({
  framework: null,
  installCommand: '',
  buildCommand: '',
  outputDirectory: 'dist',
  routes,
}))

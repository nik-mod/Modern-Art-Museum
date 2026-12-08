import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'vite'

const output = resolve('dist')
const renderOutput = resolve('node_modules/.cache/forma-prerender')
await build({
  publicDir: false,
  logLevel: 'warn',
  build: {
    ssr: 'src/prerender.tsx',
    outDir: renderOutput,
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: 'prerender.mjs' } },
  },
})

const { render, pagePaths, getPageTitle } = await import(pathToFileURL(resolve(renderOutput, 'prerender.mjs')))
const template = await readFile(resolve(output, 'index.html'), 'utf8')

const notFoundPath = '/404.html'
await Promise.all([...pagePaths, notFoundPath].map(async (path) => {
  const file = path === notFoundPath ? resolve(output, '404.html') : resolve(output, `.${path}`, 'index.html')
  await mkdir(dirname(file), { recursive: true })

  // React's image preload hints belong in the head so the browser can find them before hydration.
  const markup = render(path)
  const hintPattern = /<link rel="preload" as="image"[^>]*\/>/g
  const hints = markup.match(hintPattern)?.join('\n    ') ?? ''
  const page = template
    .replace('<title>FORMA — Museum of Modern Art</title>', `<title>${getPageTitle(path)}</title>\n    ${hints}`)
    .replace('<div id="root"></div>', () => `<div id="root" data-path="${path}">${markup.replace(hintPattern, '')}</div>`)

  await writeFile(file, page)
}))
console.log(`Pre-rendered ${pagePaths.length} pages.`)

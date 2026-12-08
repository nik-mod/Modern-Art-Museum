import { defineConfig, loadEnv, type Plugin, type UserConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { pagePaths } from './src/site.ts'

// Prepare the first paint for GSAP without waiting for the application bundle.
const heroEntrance = `if (location.pathname === '/' && !location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches &&
    performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  document.documentElement.setAttribute('data-hero-entrance', '');
  setTimeout(() => document.documentElement.removeAttribute('data-hero-entrance'), 1000);
}`

export default defineConfig(async ({ mode, command, isSsrBuild, isPreview }): Promise<UserConfig> => {
  const demo = loadEnv(mode, '.', 'FORMA_PUBLIC_DEMO').FORMA_PUBLIC_DEMO === '1'
  const { VITE_SUPABASE_URL: rawUrl, VITE_SUPABASE_PUBLISHABLE_KEY: key } = demo ? {} : loadEnv(mode, '.', 'VITE_SUPABASE_')
  let apiOrigin = ''
  if (rawUrl) {
    let url: URL | undefined
    try { url = new URL(rawUrl) } catch { /* Report the config name without printing its value. */ }
    if (!url || !rawUrl.startsWith('https://') || url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/' || url.search || url.hash) {
      throw new Error('VITE_SUPABASE_URL must be an HTTPS origin without credentials or a path.')
    }
    apiOrigin = url.origin
  }
  if (key && !/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY must contain a Supabase publishable key.')
  }

  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(heroEntrance))
  const scriptHash = btoa(String.fromCharCode(...new Uint8Array(digest)))
  const policy = [
    "default-src 'none'",
    `script-src 'self' 'sha256-${scriptHash}'`,
    "style-src 'self'",
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src 'self'${apiOrigin ? ` ${apiOrigin}` : ''}`,
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join('; ')
  const headers = {
    'Content-Security-Policy': `${policy}; frame-ancestors 'none'`,
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  }
  const buildHeaders = { ...headers, 'Strict-Transport-Security': 'max-age=31536000' }

  const siteSecurity: Plugin = {
    name: 'forma-security',
    configurePreviewServer(server) {
      const directoryRoutes = new Set(pagePaths.filter((path) => path !== '/'))
      server.middlewares.use((request, response, next) => {
        for (const [name, value] of Object.entries(headers)) response.setHeader(name, value)
        const url = 'url' in request && typeof request.url === 'string' ? request.url : '/'
        const pathname = url.split('?', 1)[0]
        const method = 'method' in request ? request.method : undefined
        if ((method === 'GET' || method === 'HEAD') && directoryRoutes.has(pathname)) {
          response.statusCode = 308
          response.setHeader('Location', `${pathname}/${url.slice(pathname.length)}`)
          response.end()
          return
        }
        next()
      })
    },
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const meta = command === 'build' ? `<meta http-equiv="Content-Security-Policy" content="${policy}" />\n    ` : ''
        return html.replace('<!-- forma-security -->', `${meta}<script>${heroEntrance}</script>`)
      },
    },
    generateBundle() {
      if (isSsrBuild) return
      const lines = Object.entries(buildHeaders).map(([name, value]) => `  ${name}: ${value}`)
      this.emitFile({ type: 'asset', fileName: '_headers', source: ['/*', ...lines, ''].join('\n') })
    },
  }

  return {
    appType: isPreview ? 'mpa' : 'spa',
    envPrefix: [],
    define: {
      'import.meta.env.VITE_FORMA_PUBLIC_DEMO': JSON.stringify(demo),
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(apiOrigin),
      'import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY': JSON.stringify(key ?? ''),
    },
    preview: { headers },
    plugins: [react(), siteSecurity],
  }
})

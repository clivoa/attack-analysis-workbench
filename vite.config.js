import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

// Content-Security-Policy for built pages (not the dev server, whose hot reload needs a websocket).
// GitHub Pages cannot send headers, so it goes in a <meta> tag. connect-src 'self' lets the app
// fetch its own datasets and nothing else, so a crafted workspace link cannot send data anywhere.
// Inline scripts (the pre-paint theme switch) are allowed by hash only.
const CSP = (scriptHashes) => [
  "default-src 'self'",
  `script-src 'self' ${scriptHashes.join(' ')}`,
  "connect-src 'self'",
  "img-src 'self' data: blob:",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src https://fonts.gstatic.com",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const contentSecurityPolicy = {
  name: 'content-security-policy',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html) {
      const hashes = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
        .map(([, body]) => `'sha256-${createHash('sha256').update(body).digest('base64')}'`)
      return html.replace('<head>', `<head>\n  <meta http-equiv="Content-Security-Policy" content="${CSP(hashes)}" />`)
    },
  },
}

// Service worker (src/sw.js): emitted at the site root with this build's file
// list and a version hash covering the bundle, the datasets and the worker
// itself, so every deploy gets a fresh cache and the old one is dropped.
const PUBLIC_FILES = ['favicon.svg', 'manifest.webmanifest']
const publicDir = fileURLToPath(new URL('./public/', import.meta.url))
const swTemplate = fileURLToPath(new URL('./src/sw.js', import.meta.url))

const serviceWorker = {
  name: 'service-worker',
  apply: 'build',
  generateBundle(_, bundle) {
    const hash = createHash('sha256')
    const files = Object.keys(bundle).filter((f) => !f.endsWith('.map')).sort()
    for (const f of files) {
      const item = bundle[f]
      hash.update(f).update(item.type === 'chunk' ? item.code : item.source)
    }
    const data = readdirSync(`${publicDir}data`).filter((f) => f.endsWith('.json')).sort().map((f) => `data/${f}`)
    for (const f of [...data, ...PUBLIC_FILES]) hash.update(f).update(readFileSync(publicDir + f))
    const template = readFileSync(swTemplate, 'utf8')
    hash.update(template)

    const precache = ['./', ...files.filter((f) => f !== 'index.html'), ...data, ...PUBLIC_FILES]
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: template
        .replace('const VERSION = "__VERSION__";', `const VERSION = ${JSON.stringify(hash.digest('hex').slice(0, 12))};`)
        .replace('const PRECACHE = __PRECACHE__;', `const PRECACHE = ${JSON.stringify(precache)};`),
    })
  },
}

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: '/attack-analysis-workbench/',
  plugins: [contentSecurityPolicy, serviceWorker],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      output: {
        // Function form: Rolldown (Vite 8+) no longer accepts the object form.
        manualChunks: (id) => (/[\\/]node_modules[\\/]d3(-[^\\/]+)?[\\/]/.test(id) ? 'd3' : undefined)
      }
    }
  },
  server: {
    port: 5173,
    open: true
  }
})

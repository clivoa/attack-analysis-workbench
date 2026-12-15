import { createHash } from 'node:crypto'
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

export default defineConfig({
  root: 'src',
  publicDir: '../public',
  base: '/attack-analysis-workbench/',
  plugins: [contentSecurityPolicy],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'd3': ['d3']
        }
      }
    }
  },
  server: {
    port: 5173,
    open: true
  }
})

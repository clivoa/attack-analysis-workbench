import { createServer } from 'node:http'
import { deflateRawSync } from 'node:zlib'
import { expect, test } from '@playwright/test'
import { FORMAT, open, stored, wsToken } from './helpers.js'

// SECURITY: a #ws= link is attacker-controlled input. Opening one must not run code, must not
// load anything without consent, must survive hostile payloads, and the page must not be able to
// send data to another origin. The "other origin" is a local server that records every request.

let server, port
const hits = []
test.beforeAll(async () => {
  server = createServer((req, res) => { hits.push(`${req.method} ${req.url}`); res.writeHead(204, { 'Access-Control-Allow-Origin': '*' }); res.end() })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  port = server.address().port
})
test.afterAll(() => new Promise((r) => server.close(r)))
test.beforeEach(() => { hits.length = 0 })

const toast = (page) => page.locator('#app-toast')

test('damaged, oversized and foreign links are refused with a message', async ({ page }) => {
  await open(page, '#ws=1.@@@not-base64@@@')
  await expect(toast(page)).toContainText('is damaged')

  await open(page, `#ws=1.${'A'.repeat(30000)}`)
  await expect(toast(page)).toContainText('too long')

  await open(page, `#ws=${wsToken({ format: 'something-else', profile: ['G0016'] })}`)
  await expect(toast(page)).toContainText('not a workbench workspace')
  await expect(page.locator('#ws-modal')).toHaveCount(0)
})

test('a deflate bomb is stopped before it is parsed', async ({ page }) => {
  // ~16 KB of token expanding to 50 MB of zeros.
  const bomb = `1.${deflateRawSync(Buffer.alloc(50_000_000, 0x20), { level: 9 }).toString('base64url')}`
  expect(bomb.length).toBeLessThan(80_000)
  await open(page, `#ws=${bomb.slice(0, 19_996)}`) // under the token cap (and whole base64 quads): decode must hit the size cap
  await expect(toast(page)).toContainText(/expands to more data|is damaged/)
  await expect(page.locator('#ws-modal')).toHaveCount(0)
})

test('script payloads in a shared workspace stay inert text', async ({ page }) => {
  const xss = `<img src=x onerror="window.__pwned=1;fetch('http://127.0.0.1:${port}/xss')">`
  const ws = {
    format: FORMAT, version: 1, attackVersion: `20.1${xss}`,
    profile: ['G0016', xss, '__proto__'], telemetry: [xss], backlog: { T1059: xss, [xss]: 'done', T1190: 'planned' },
    rules: [{ n: xss, t: ['T1059', `T9999${xss}`], s: 'active', src: xss }, { n: 'no techniques', t: [xss] }, 'junk'],
    graph: ['G0016', xss],
  }
  await open(page, `#ws=${wsToken(ws)}`)
  await expect(page.locator('#ws-modal')).toContainText('3 profile entities')
  await page.locator('[data-act="load"]').click()

  const s = await stored(page)
  expect(s.profile).toEqual(['G0016'])          // unknown ids dropped
  expect(s.telemetry).toEqual([])
  expect(s.backlog).toEqual({ T1190: 'planned' }) // only valid technique + status pairs
  expect(s.rules).toHaveLength(1)
  expect(s.rules[0].t).toEqual(['T1059'])

  // The rule name is rendered — as text.
  await page.evaluate(() => window.Detect.focus('T1059.001')) // inherits the parent-level rule
  await expect(page.locator('.cov-name').first()).toHaveText(xss)
  await page.waitForTimeout(500)
  expect(await page.evaluate(() => window.__pwned)).toBeUndefined()
  expect(hits).toEqual([])
})

test('CSP blocks requests to other origins', async ({ page }) => {
  await open(page)
  const result = await page.evaluate(async (url) => {
    try { await fetch(url, { mode: 'no-cors' }); return 'sent' } catch { return 'blocked' }
  }, `http://127.0.0.1:${port}/exfil`)
  expect(result).toBe('blocked')
  expect(hits).toEqual([])
})

test('the app refuses to run inside a frame', async ({ page, baseURL }) => {
  await page.setContent(`<iframe src="${baseURL}" width="900" height="400"></iframe>`)
  const frame = page.frameLocator('iframe')
  await expect(frame.locator('[data-testid="framed-warning"]')).toContainText('clickjacking')
  await expect(frame.locator('.menu')).toHaveCount(0)
})

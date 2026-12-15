import { expect, test } from '@playwright/test'
import { open } from './helpers.js'

// The service worker must make the app work offline without ever serving an
// outdated dataset to an online visitor (data/*.json is network-first).

async function controlled(page) {
  await page.evaluate(() => navigator.serviceWorker.ready)
  if (!(await page.evaluate(() => !!navigator.serviceWorker.controller))) await page.reload()
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true)
}

test('works offline from the precache', async ({ page, context }) => {
  await open(page)
  await controlled(page)
  const caches = await page.evaluate(() => caches.keys())
  expect(caches.filter((k) => k.startsWith('aaw-'))).toHaveLength(1)

  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#attack-version')).toHaveText(/^v20/)
  await page.evaluate(() => window.Workspace.loadDemo('agentic'))
  await expect(page.locator('.profile-chip')).toHaveCount(5)
  await context.setOffline(false)
})

test('online visits always get the current dataset, not the cached one', async ({ page, context }) => {
  await open(page)
  await controlled(page)

  // Simulate a cache left behind by an older release of the dataset.
  await page.evaluate(async () => {
    const url = new URL('data/attack-data.json', location.href).href
    const cache = await caches.open((await caches.keys()).find((k) => k.startsWith('aaw-')))
    const data = await (await cache.match(url, { ignoreVary: true })).json()
    data.attackVersion = '1.0'
    await cache.put(url, new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json' } }))
  })

  // Online, the stale copy is never served: the network wins...
  await page.reload()
  await expect(page.locator('#attack-version')).toHaveText(/^v20/)

  // ...and refreshes the cache, so the next offline visit is current too.
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('#attack-version')).toHaveText(/^v20/)
  await context.setOffline(false)
})

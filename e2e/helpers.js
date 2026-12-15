import { deflateRawSync } from 'node:zlib'
import { expect } from '@playwright/test'

export const FORMAT = 'attack-analysis-workbench/workspace'

/** Encodes a workspace the way Share → Copy workspace link does. */
export function wsToken(obj, { raw = false } = {}) {
  const json = Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj))
  return raw ? `0.${json.toString('base64url')}` : `1.${deflateRawSync(json).toString('base64url')}`
}

/** Opens the app without the first-visit tour, collecting console errors and CSP violations. */
export async function open(page, hash = '') {
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  await page.addInitScript(() => {
    if (location.protocol === 'about:') return
    localStorage.setItem('attack-workbench-toured', '1')
    document.addEventListener('securitypolicyviolation', (e) => {
      (window.__csp ||= []).push(`${e.violatedDirective} ${e.blockedURI}`)
    })
  })
  // A hash-only change would not reload the app, so always start from a blank page.
  await page.goto('about:blank')
  await page.goto(hash ? `./${hash}` : './')
  await expect(page.locator('#attack-version')).toHaveText(/^v\d+/)
  return errors
}

export const menu = (page, id) => page.locator(`.menu[data-menu="${id}"] .menu-btn`)
export const item = (page, label) => page.locator('.menu.open .menu-item', { hasText: label })

export const stored = (page) => page.evaluate(() => ({
  profile: JSON.parse(localStorage.getItem('attack-workbench-profile') || '[]'),
  telemetry: JSON.parse(localStorage.getItem('attack-workbench-telemetry') || '[]'),
  backlog: JSON.parse(localStorage.getItem('attack-workbench-backlog') || '{}'),
  rules: JSON.parse(localStorage.getItem('attack-workbench-rules') || '[]'),
}))

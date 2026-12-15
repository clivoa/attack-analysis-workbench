import { expect, test } from '@playwright/test'
import { item, menu, open, stored, wsToken } from './helpers.js'

test('menus open, switch on hover and close on Escape', async ({ page }) => {
  const errors = await open(page)
  await menu(page, 'file').click()
  await expect(page.locator('.menu[data-menu="file"] .menu-list')).toBeVisible()
  await menu(page, 'help').hover()
  await expect(page.locator('.menu.open')).toHaveAttribute('data-menu', 'help')
  await expect(item(page, 'Security policy')).toHaveAttribute('href', /security\/policy$/)
  await page.keyboard.press('Escape')
  await expect(page.locator('.menu.open')).toHaveCount(0)
  // Nothing to share in an empty workspace.
  await menu(page, 'share').click()
  await expect(item(page, 'Copy workspace link')).toBeDisabled()
  expect(errors).toEqual([])
  expect(await page.evaluate(() => window.__csp || [])).toEqual([])
})

test('agentic AI demo stages a full workspace', async ({ page }) => {
  await open(page)
  await menu(page, 'file').click()
  await item(page, 'Load demo scenario').click()
  await page.locator('[data-demo="agentic"]').click()
  await expect(page).toHaveURL(/#detect$/)
  await expect(page.locator('.profile-chip')).toHaveCount(5)
  await expect(page.locator('#dt-summary')).toContainText('techniques in scope')
  const s = await stored(page)
  expect(s.profile).toEqual(['C0062', 'C0064', 'S9035', 'S9045', 'S9052'])
  expect(s.telemetry.length).toBeGreaterThan(50)
})

test('save then open restores the workspace', async ({ page }, info) => {
  await open(page)
  await page.evaluate(() => window.Workspace.loadDemo('classic'))
  await page.evaluate(() => window.Detect.setBacklog({ T1059: 'planned' }))
  const before = await stored(page)

  const dl = page.waitForEvent('download')
  await page.keyboard.press('ControlOrMeta+s')
  const file = info.outputPath('ws.json')
  await (await dl).saveAs(file)

  await page.evaluate(() => { window.confirm = () => true })
  await menu(page, 'file').click()
  await item(page, 'New workspace').click()
  expect((await stored(page)).profile).toEqual([])

  const chooser = page.waitForEvent('filechooser')
  await menu(page, 'file').click()
  await item(page, 'Open workspace').click()
  await (await chooser).setFiles(file)
  await expect(page.locator('.profile-chip')).toHaveCount(2)
  expect(await stored(page)).toEqual(before)
})

test('share link round-trips into a fresh browser, only on consent', async ({ page, browser, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await open(page)
  await page.evaluate(() => {
    window.Workspace.loadDemo('agentic')
    window.Rules.setAll([{ n: 'Web exploit', t: ['T1190'], s: 'active', src: 'rules.csv' }])
  })
  const sent = await stored(page)
  await menu(page, 'share').click()
  await item(page, 'Copy workspace link').click()
  await expect(page.locator('#app-toast')).toHaveText('Workspace link copied')
  const link = await page.evaluate(() => navigator.clipboard.readText())
  expect(link).toMatch(/#ws=1\./)

  const other = await (await browser.newContext()).newPage()
  await open(other, link.slice(link.indexOf('#')))
  await expect(other.locator('#ws-modal')).toContainText('5 profile entities')
  await expect(other).not.toHaveURL(/#ws=/) // token is dropped from the address bar
  await other.locator('[data-act="cancel"]').click()
  expect((await stored(other)).profile).toEqual([]) // "Keep mine" changes nothing

  await open(other, link.slice(link.indexOf('#')))
  await other.locator('[data-act="load"]').click()
  expect(await stored(other)).toEqual(sent)
})

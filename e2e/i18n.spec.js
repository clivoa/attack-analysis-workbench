import { expect, test } from '@playwright/test'
import { menu, open } from './helpers.js'

test.describe('Portuguese browser', () => {
  test.use({ locale: 'pt-BR' })

  test('English is the default even for a Portuguese browser', async ({ page }) => {
    await open(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(menu(page, 'file')).toHaveText('File')
  })

  test('the Portuguese UI, once chosen', async ({ page }) => {
    await page.addInitScript(() => { try { localStorage.setItem('aaw-lang', 'pt-BR') } catch {} })
    const errors = await open(page)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    await expect(page.locator('.tab[data-view="explore"]')).toHaveText('Explorar')
    await expect(page.locator('#search')).toHaveAttribute('placeholder', /Buscar grupos/)
    await expect(menu(page, 'file')).toHaveText('Arquivo')
    await expect(page.locator('#lang-toggle')).toHaveText('PT')

    // Plurals and interpolation, after loading the agentic demo.
    await page.evaluate(() => window.Workspace.loadDemo('agentic'))
    await page.locator('.tab[data-view="matrix"]').click()
    await expect(page.locator('#matrix-mode')).toContainText('perfil de ameaça (5 entidades)')
    await page.locator('.tab[data-view="detect"]').click()
    await expect(page.locator('#dt-summary')).toContainText('técnicas no escopo')

    // ATT&CK content stays in English.
    await expect(page.locator('.profile-chip').first()).toContainText('Anthropic AI-orchestrated Campaign')
    expect(errors).toEqual([])
  })

  test('switching language is remembered across visits', async ({ page }) => {
    await page.addInitScript(() => { try { if (!localStorage.getItem('aaw-lang')) localStorage.setItem('aaw-lang', 'pt-BR') } catch {} })
    await open(page)
    await page.locator('#lang-toggle').click()
    await expect(page.locator('.tab[data-view="explore"]')).toHaveText('Explore')
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.reload()
    await expect(menu(page, 'file')).toHaveText('File')
  })
})

test('Help menu lists the languages and marks the current one', async ({ page }) => {
  await open(page)
  await menu(page, 'help').click()
  const pt = page.locator('.menu.open .menu-item', { hasText: 'Português (Brasil)' })
  await expect(page.locator('.menu.open .menu-item', { hasText: 'English' })).toContainText('✓')
  await pt.click()
  await expect(page.locator('.tab[data-view="detect"]')).toHaveText('Detecções')
})

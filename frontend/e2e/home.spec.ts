import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

// SC-008: nessuna violazione WCAG 2.1 A o AA, di qualunque gravità.
const WCAG_21_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

// SC-004: the user learns that the service is down within 10 seconds.
const UNAVAILABLE_MESSAGE_DEADLINE_MS = 10_000

test.beforeEach(async ({ page }) => {
  await interceptPlannerApis(page)
})

test('mostra nome, disclaimer e Servizio operativo', async ({ page }) => {
  await page.goto('/')

  await expect(page).toHaveTitle('Valanghe')
  await expect(page.locator('html')).toHaveAttribute('lang', 'it')
  await expect(page.getByRole('heading', { level: 1, name: 'Valanghe' })).toBeVisible()
  await expect(page.getByText(/Progetto dimostrativo/)).toBeVisible()
  await expect(page.getByRole('status')).toHaveText('Servizio operativo')
})

test("mostra Servizio non disponibile quando l'API non risponde", async ({ page }) => {
  await page.route('**/api/health', (route) => route.abort())

  await page.goto('/')

  await expect(page.getByRole('status')).toContainText('Servizio non disponibile al momento', {
    timeout: UNAVAILABLE_MESSAGE_DEADLINE_MS,
  })
})

test('nessuno scorrimento orizzontale a 360 px', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })

  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Servizio operativo')

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalScroll).toBe(false)
})

test('nessuna violazione WCAG 2.1 A o AA', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Servizio operativo')
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeVisible()
  await expect(page.getByRole('region', { name: 'Bollettino' })).toBeVisible()

  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_21_A_AA).analyze()

  expect(violations).toEqual([])
})

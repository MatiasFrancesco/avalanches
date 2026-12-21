import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const BLOCKING_IMPACTS = ['serious', 'critical']

// SC-004: the user learns that the service is down within 10 seconds.
const UNAVAILABLE_MESSAGE_DEADLINE_MS = 10_000

const HEALTHY_REPORT = {
  status: 'healthy',
  checkedAt: '2026-01-15T08:30:00+00:00',
  components: [{ name: 'database', status: 'healthy' }],
}

test('mostra nome, disclaimer e Servizio operativo', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, json: HEALTHY_REPORT }))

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
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, json: HEALTHY_REPORT }))

  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Servizio operativo')

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalScroll).toBe(false)
})

test('nessuna violazione axe serious o critical', async ({ page }) => {
  await page.route('**/api/health', (route) => route.fulfill({ status: 200, json: HEALTHY_REPORT }))

  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Servizio operativo')

  const { violations } = await new AxeBuilder({ page }).analyze()
  const blockingViolations = violations.filter((violation) =>
    BLOCKING_IMPACTS.includes(violation.impact ?? ''),
  )
  expect(blockingViolations).toEqual([])
})

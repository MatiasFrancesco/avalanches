import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

// SC-009: soglia "buona" del Core Web Vital CLS.
const MAX_CUMULATIVE_LAYOUT_SHIFT = 0.1

test('at 1024 px the panels are beside the map', async ({ page }) => {
  await openPlanner(page, { width: 1024, height: 768 })

  const { map, evaluation } = await layoutBoxes(page)

  expect(evaluation.x).toBeGreaterThanOrEqual(map.x + map.width)
})

test('at 375 px the panels are below the map', async ({ page }) => {
  await openPlanner(page, { width: 375, height: 812 })

  const { map, evaluation } = await layoutBoxes(page)

  expect(evaluation.y).toBeGreaterThanOrEqual(map.y + map.height)
})

test('has no horizontal scroll at 360 px', async ({ page }) => {
  await openPlanner(page, { width: 360, height: 740 })
  await expect(page.getByRole('radiogroup', { name: "Data dell'uscita" })).toBeVisible()

  const hasHorizontalScroll = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  )
  expect(hasHorizontalScroll).toBe(false)
})

test('the page does not shift when the outing dates arrive after the map', async ({ page }) => {
  await page.addInitScript(recordLayoutShift)
  await page.setViewportSize({ width: 412, height: 823 })
  await interceptPlannerApis(page)
  let releaseDates = () => {}
  const datesHeldBack = new Promise<void>((resolve) => {
    releaseDates = resolve
  })
  await page.route('**/api/outing-dates', async (route) => {
    await datesHeldBack
    await route.fallback()
  })
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeVisible()

  releaseDates()
  await expect(page.getByRole('region', { name: 'Bollettino' })).toBeVisible()

  await expect.poll(() => cumulativeLayoutShift(page)).toBeLessThanOrEqual(MAX_CUMULATIVE_LAYOUT_SHIFT)
})

// Eseguita nella pagina prima di ogni script: somma gli spostamenti come fa il Core Web Vital.
function recordLayoutShift() {
  let total = 0
  new PerformanceObserver((list) => {
    for (const entry of list.getEntries()) {
      total += (entry as PerformanceEntry & { value: number }).value
    }
    document.documentElement.dataset.layoutShift = String(total)
  }).observe({ type: 'layout-shift', buffered: true })
}

async function cumulativeLayoutShift(page: Page): Promise<number> {
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve))))
  return page.evaluate(() => Number(document.documentElement.dataset.layoutShift ?? 0))
}

async function openPlanner(page: Page, viewport: { width: number; height: number }) {
  await page.setViewportSize(viewport)
  await interceptPlannerApis(page)
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeVisible()
}

async function layoutBoxes(page: Page) {
  const map = await page.getByRole('region', { name: 'Mappa del percorso' }).boundingBox()
  const evaluation = await page.getByRole('region', { name: 'Valutazione del percorso' }).boundingBox()
  if (map === null || evaluation === null) {
    throw new Error('Mappa o valutazione non visibili.')
  }
  return { map, evaluation }
}

import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

// SC-009: soglia "buona" del Core Web Vital CLS.
const MAX_CUMULATIVE_LAYOUT_SHIFT = 0.1

// SC-001
test('at 1280 × 800 the map, title, first waypoint, "Aggiungi tappa" and legend are visible without scrolling', async ({
  page,
}) => {
  await openPlanner(page, { width: 1280, height: 800 })

  const withoutScrolling = { ratio: 1 }
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeInViewport(withoutScrolling)
  await expect(page.getByRole('heading', { name: 'Costruisci il tuo percorso' })).toBeInViewport(withoutScrolling)
  await expect(page.getByRole('combobox', { name: 'Tappa 1' })).toBeInViewport(withoutScrolling)
  await expect(page.getByRole('button', { name: 'Aggiungi tappa' })).toBeInViewport(withoutScrolling)
  await expect(page.getByRole('list', { name: 'Legenda' })).toBeInViewport(withoutScrolling)
})

// FR-004
test('at 1280 × 800 the map and the disclaimer stay visible while the panel scrolls', async ({ page }) => {
  await openPlanner(page, { width: 1280, height: 800 })
  await expect(page.getByRole('region', { name: 'Bollettino' })).toBeVisible()
  const attributions = page.getByRole('list', { name: 'Attribuzioni' })
  await expect(attributions).not.toBeInViewport()

  await attributions.scrollIntoViewIfNeeded()

  await expect(attributions).toBeInViewport()
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeInViewport({ ratio: 1 })
  await expect(page.getByText(/^Progetto dimostrativo/)).toBeInViewport({ ratio: 1 })
})

// SC-001, FR-004
test('at 1280 × 800 "Salva" is visible from the start and stays still while the panel scrolls', async ({ page }) => {
  await openPlanner(page, { width: 1280, height: 800 })
  const save = page.getByRole('button', { name: 'Salva', exact: true })
  await expect(save).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('region', { name: 'Bollettino' })).toBeVisible()
  const positionBeforeScrolling = await save.boundingBox()

  await page.getByRole('list', { name: 'Attribuzioni' }).scrollIntoViewIfNeeded()

  expect(await save.boundingBox()).toEqual(positionBeforeScrolling)
})

test('at 1024 px the panels are beside the map', async ({ page }) => {
  await openPlanner(page, { width: 1024, height: 768 })

  const { map, evaluation } = await layoutBoxes(page)

  expect(evaluation.x).toBeGreaterThanOrEqual(map.x + map.width)
})

// FR-001
test('at 768 px the map is still wider than the panel', async ({ page }) => {
  await openPlanner(page, { width: 768, height: 1024 })

  const { map, evaluation } = await layoutBoxes(page)

  expect(evaluation.x).toBeGreaterThanOrEqual(map.x + map.width)
  expect(map.width).toBeGreaterThan(evaluation.width)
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

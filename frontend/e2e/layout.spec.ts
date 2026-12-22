import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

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

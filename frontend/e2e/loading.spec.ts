import { expect, test } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

const MAX_STYLESHEET_BYTES = 200_000

// Leaflet distribuisce le tile su questi tre sottodomini.
const TILE_ORIGINS = ['a', 'b', 'c'].map((subdomain) => `https://${subdomain}.tile.opentopomap.org`)

test('downloads the map code together with the page code, without waiting for it to run', async ({ page }) => {
  await interceptPlannerApis(page)
  await page.route('**/assets/index-*.js', (route) => route.abort())
  const mapCode = page.waitForRequest('**/assets/RouteMap-*.js', { timeout: 5_000 })

  await page.goto('/')

  await expect(mapCode).resolves.toBeDefined()
})

// Gli stili bloccano il primo disegno: il tetto evita di portarsi dietro quelli dei componenti non usati.
test('the page stylesheet stays within its size budget', async ({ page }) => {
  await interceptPlannerApis(page)
  const stylesheet = page.waitForResponse('**/assets/index-*.css')

  await page.goto('/')

  const { length: sizeInBytes } = await (await stylesheet).body()
  expect(sizeInBytes).toBeLessThanOrEqual(MAX_STYLESHEET_BYTES)
})

test('connects to the tile servers before the map code asks for them', async ({ page }) => {
  await interceptPlannerApis(page)
  await page.goto('/')

  const preconnected = await page
    .locator('link[rel="preconnect"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))

  expect(preconnected).toEqual(TILE_ORIGINS)
})

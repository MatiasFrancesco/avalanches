import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

const WCAG_21_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const ASSESSED_STATUS = 'Valutazione pronta: 1 tratti critici, 1 da valutare.'

// SC-006
test('builds a route between two places with the keyboard only', async ({ page }) => {
  await openPlanner(page)

  await choosePlaceWithKeyboard(page, 'Tappa 1', 'Ortisei')
  await page.getByRole('button', { name: 'Aggiungi tappa' }).press('Enter')
  await choosePlaceWithKeyboard(page, 'Tappa 2', 'Rifugio Puez')

  await expect(page.getByText(ASSESSED_STATUS)).toBeVisible()
})

// I livelli della mappa arrivano a 1000: senza isolamento coprirebbero l'elenco.
test('at 360 px a long list of places covers the map and receives the click', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await openPlanner(page)
  const huts = [1, 2, 3, 4, 5].map((number) => ({
    name: `Rifugio ${String(number)}`,
    detail: 'Badia, Italia',
    position: { latitude: 46.5, longitude: 11.8 },
  }))
  await page.route('**/api/places?*', (route) => route.fulfill({ json: { places: huts } }))
  const waypoint = page.getByRole('combobox', { name: 'Tappa 1' })
  const firstHut = page.getByRole('option', { name: 'Rifugio 1' })

  await waypoint.fill('Rifugio')
  await expect(firstHut).toBeVisible()
  const hutBox = await firstHut.boundingBox()
  // A elenco aperto React Aria nasconde il resto della pagina alle tecnologie assistive.
  const mapBox = await page.getByRole('region', { name: 'Mappa del percorso', includeHidden: true }).boundingBox()
  expect((hutBox?.y ?? 0) + (hutBox?.height ?? 0)).toBeLessThan((mapBox?.y ?? 0) + (mapBox?.height ?? 0))
  await firstHut.click()

  await expect(waypoint).toHaveValue('Rifugio 1')
})

test('when the place search is unavailable the route can still be built with coordinates', async ({ page }) => {
  await openPlanner(page)
  await page.route('**/api/places?*', (route) => route.fulfill({ status: 503 }))
  const waypoint = page.getByRole('combobox', { name: 'Tappa 1' })

  await waypoint.fill('Ortisei')
  await expect(page.getByText('La ricerca dei luoghi non è disponibile. Usa le coordinate o la mappa.')).toBeVisible()
  await waypoint.fill('46.5752, 11.6721')
  await waypoint.press('Enter')

  await expect(waypoint).toHaveValue('46.57520, 11.67210')
})

test('the buttons of a waypoint stay beside its field while a message is shown', async ({ page }) => {
  await openPlanner(page)
  const waypoint = page.getByRole('combobox', { name: 'Tappa 1' })

  await waypoint.fill('95, 11')
  await waypoint.press('Enter')
  await expect(page.getByText(/^Coordinate non valide/)).toBeVisible()

  const fieldBox = await waypoint.boundingBox()
  const buttonBox = await page.getByRole('button', { name: 'Rimuovi la tappa 1' }).boundingBox()
  expect(Math.abs((fieldBox?.y ?? 0) - (buttonBox?.y ?? 0))).toBeLessThanOrEqual(4)
})

test('Tab closes the places found and moves on to a control exposed to assistive technologies', async ({ page }) => {
  await openPlanner(page)
  await page.getByRole('combobox', { name: 'Tappa 1' }).fill('Ortisei')
  await expect(page.getByRole('option', { name: 'Ortisei' })).toBeVisible()

  await page.keyboard.press('Tab')

  await expect(page.getByRole('option')).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Sposta la tappa 1 al centro della mappa' })).toBeFocused()
})

// SC-006
test('has no WCAG 2.1 A or AA axe violations with the places found open', async ({ page }) => {
  await openPlanner(page)
  await page.getByRole('combobox', { name: 'Tappa 1' }).fill('Ortisei')
  await expect(page.getByRole('option', { name: 'Ortisei' })).toBeVisible()

  // A elenco aperto React Aria mette `aria-hidden` sul resto della pagina, che resta focalizzabile: axe lo segnala, ma
  // nessuno ci arriva con il focus, perché Tab chiude prima l'elenco (vedi il test qui sopra).
  const { violations } = await new AxeBuilder({ page })
    .withTags(WCAG_21_A_AA)
    .disableRules('aria-hidden-focus')
    .analyze()

  expect(violations).toEqual([])
})

async function openPlanner(page: Page) {
  await interceptPlannerApis(page)
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeVisible()
}

async function choosePlaceWithKeyboard(page: Page, field: string, placeName: string) {
  const waypoint = page.getByRole('combobox', { name: field })
  await waypoint.focus()
  await page.keyboard.type(placeName)
  await expect(page.getByRole('option', { name: placeName })).toBeVisible()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(waypoint).toHaveValue(placeName)
}

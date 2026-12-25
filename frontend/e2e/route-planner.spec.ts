import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

// SC-008: nessuna violazione WCAG 2.1 A o AA, di qualunque gravità.
const WCAG_21_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const ASSESSED_STATUS = 'Valutazione pronta: 1 tratti critici, 1 da valutare.'
const MAX_TAB_PRESSES = 60

test('draws a route with the mouse and sees flagged segments, summary and bulletin info', async ({ page }) => {
  const map = await openPlanner(page)

  await drawRoute(map)

  await expect(routePoints(page)).toHaveCount(2)
  const evaluation = page.getByRole('region', { name: 'Valutazione del percorso' })
  await expect(evaluation.getByText(ASSESSED_STATUS)).toBeVisible()
  await expect(evaluation.getByText(/^0,1 km · dislivello \+30 m/)).toBeVisible()
  await expect(evaluation.getByRole('list', { name: 'Tratti segnalati' }).locator(':scope > li')).toHaveCount(2)
  await expect(page.getByRole('region', { name: 'Bollettino' })).toContainText('Licenza CC BY 4.0')
})

test('shows mandatory kit and motivated suggestions', async ({ page }) => {
  const map = await openPlanner(page)

  await drawRoute(map)

  const equipment = page.getByRole('region', { name: 'Attrezzatura' })
  await expect(equipment.getByRole('list', { name: 'Obbligatoria' }).getByRole('listitem')).toHaveText([
    'ARTVA',
    'Pala',
    'Sonda',
  ])
  await expect(equipment.getByRole('list', { name: 'Consigliata' }).getByRole('listitem')).toHaveText([
    'Zaino airbag — per: neve ventata',
    'Casco — per: neve ventata',
  ])
})

test('dragging a marker moves the point and re-assesses the route', async ({ page }) => {
  const map = await openPlanner(page)
  await drawRoute(map)
  await expect(page.getByText(ASSESSED_STATUS)).toBeVisible()
  const firstWaypoint = page.getByRole('combobox', { name: 'Tappa 1' })
  const positionBefore = await firstWaypoint.inputValue()
  const reassessment = page.waitForRequest('**/api/route-assessments')

  await dragBy(page, page.getByTitle('Tappa 1'), { x: 40, y: 40 })

  await expect(firstWaypoint).not.toHaveValue(positionBefore)
  await reassessment
})

test('completes the flow with the keyboard only', async ({ page }) => {
  await openPlanner(page)

  // Ordine del contratto UI: mappa, tappe, data, valutazione.
  await tabTo(page, page.getByRole('region', { name: 'Mappa del percorso' }))
  await page.keyboard.press('Enter')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect(routePoints(page)).toHaveCount(2)
  await tabTo(page, page.getByRole('combobox', { name: 'Tappa 1' }))
  await tabTo(page, page.getByRole('radio', { name: /^Oggi/ }))
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: /^Domani/ })).toBeChecked()
  await page.keyboard.press('ArrowUp')

  await expect(page.getByText(ASSESSED_STATUS)).toBeVisible()
  await tabTo(page, page.getByRole('button', { name: 'Mostra sulla mappa' }).first())
  await page.keyboard.press('Enter')
  await expect(page.locator('path.route-segment-highlight')).toHaveCount(1)
})

test('shows the route-too-long message', async ({ page }) => {
  const map = await openPlanner(page)
  await page.route('**/api/route-assessments', (route) =>
    route.fulfill({
      status: 400,
      contentType: 'application/problem+json',
      json: { title: 'Percorso troppo lungo', status: 400, errorCode: 'route-too-long' },
    }),
  )

  await drawRoute(map)

  await expect(page.getByText('Il percorso supera i 30 km. Accorcialo per valutarlo.')).toBeVisible()
})

test('has no WCAG 2.1 A or AA axe violations on the planner', async ({ page }) => {
  const map = await openPlanner(page)
  await drawRoute(map)
  await expect(page.getByText(ASSESSED_STATUS)).toBeVisible()

  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_21_A_AA).analyze()

  expect(violations).toEqual([])
})

// axe segnala `link-in-text-block` solo quando riesce a calcolare lo sfondo, cioè con le tile vere: qui si verifica lo stile.
test('underlines the links in the map attribution', async ({ page }) => {
  await openPlanner(page)

  const decorations = await page
    .locator('.leaflet-control-attribution a')
    .evaluateAll((links) => links.map((link) => getComputedStyle(link).textDecorationLine))

  expect(decorations.length).toBeGreaterThan(0)
  expect(decorations.every((decoration) => decoration.includes('underline'))).toBe(true)
})

async function openPlanner(page: Page): Promise<Locator> {
  await interceptPlannerApis(page)
  await page.goto('/')
  const map = page.getByRole('region', { name: 'Mappa del percorso' })
  await expect(map).toBeVisible()
  return map
}

async function drawRoute(map: Locator) {
  await map.click({ position: { x: 200, y: 200 } })
  await map.click({ position: { x: 260, y: 140 } })
}

function routePoints(page: Page): Locator {
  return page.getByRole('list', { name: 'Tappe del percorso' }).getByRole('listitem')
}

async function dragBy(page: Page, target: Locator, offset: { x: number; y: number }) {
  const box = await target.boundingBox()
  if (box === null) {
    throw new Error('Elemento da trascinare non visibile.')
  }
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  await page.mouse.move(center.x, center.y)
  await page.mouse.down()
  await page.mouse.move(center.x + offset.x, center.y + offset.y, { steps: 10 })
  await page.mouse.up()
}

async function tabTo(page: Page, target: Locator) {
  for (let presses = 0; presses < MAX_TAB_PRESSES; presses++) {
    if (await target.evaluate((element) => element === document.activeElement)) {
      return
    }
    await page.keyboard.press('Tab')
  }
  throw new Error(`Elemento non raggiungibile con Tab in ${String(MAX_TAB_PRESSES)} pressioni.`)
}

import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

const WCAG_21_A_AA = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

test('a saved route opens again after a reload, with the same waypoints', async ({ page }) => {
  await openPlanner(page)
  await addPointsAtCenter(page, 2)
  const waypoints = await waypointLabels(page)
  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await page.getByRole('textbox', { name: 'Nome del percorso' }).fill('Giro del Puez')
  await page.getByRole('dialog').getByRole('button', { name: 'Salva' }).click()
  await expect(page.getByText('Percorso «Giro del Puez» salvato su questo dispositivo.')).toBeVisible()

  await page.reload()
  await page.getByRole('button', { name: 'Percorsi salvati' }).click()
  await page.getByRole('button', { name: 'Apri Giro del Puez' }).click()

  await expect.poll(() => waypointLabels(page)).toEqual(waypoints)
})

test('saving, opening and deleting a route work with the keyboard alone', async ({ page }) => {
  await openPlanner(page)
  await addPointsAtCenter(page, 2)
  const save = page.getByRole('button', { name: 'Salva', exact: true })
  const savedRoutes = page.getByRole('button', { name: 'Percorsi salvati' })

  await save.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Salva percorso' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('textbox', { name: 'Nome del percorso' })).toBeFocused()
  await page.keyboard.press('Control+A')
  await page.keyboard.type('Giro del Puez')
  await page.keyboard.press('Enter')
  await expect(save).toBeFocused()

  await savedRoutes.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Percorsi salvati' })).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Apri Giro del Puez' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(savedRoutes).toBeFocused()

  await savedRoutes.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Percorsi salvati' })).toBeVisible()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Elimina Giro del Puez' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('alertdialog')).toBeVisible()
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Annulla', exact: true })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page.getByText('Non hai ancora percorsi salvati su questo dispositivo.')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(savedRoutes).toBeFocused()
})

// SC-006
test('every dialog is accessible and fits a 360 px wide screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await openPlanner(page)
  await addPointsAtCenter(page, 2)

  await page.getByRole('button', { name: 'Salva', exact: true }).click()
  await expectAccessibleDialogWithoutHorizontalScroll(page, 'Salva percorso')
  await page.getByRole('textbox', { name: 'Nome del percorso' }).fill('a'.repeat(80))
  await page.keyboard.press('Enter')

  await page.getByRole('button', { name: 'Percorsi salvati' }).click()
  await expectAccessibleDialogWithoutHorizontalScroll(page, 'Percorsi salvati')

  await page.getByRole('button', { name: /^Elimina a+$/ }).click()
  await expectAccessibleDialogWithoutHorizontalScroll(page, /^Vuoi eliminare/)
})

async function expectAccessibleDialogWithoutHorizontalScroll(page: Page, name: string | RegExp) {
  const dialog = page.getByRole('dialog', { name }).or(page.getByRole('alertdialog', { name }))
  await expect(dialog).toBeVisible()
  // La dissolvenza di apertura falserebbe i contrasti misurati da axe. `finished` non va bene: fallisce se l'animazione è annullata.
  await expect
    .poll(() => page.evaluate(() => document.getAnimations().some(({ playState }) => playState === 'running')))
    .toBe(false)

  const { violations } = await new AxeBuilder({ page }).withTags(WCAG_21_A_AA).analyze()
  expect(violations).toEqual([])
  const hasHorizontalScroll = await dialog.evaluate((element) =>
    [element, document.documentElement].some(({ scrollWidth, clientWidth }) => scrollWidth > clientWidth),
  )
  expect(hasHorizontalScroll).toBe(false)
}

async function openPlanner(page: Page) {
  await interceptPlannerApis(page)
  await page.goto('/')
  await expect(page.getByRole('region', { name: 'Mappa del percorso' })).toBeVisible()
}

async function addPointsAtCenter(page: Page, count: number) {
  for (let added = 0; added < count; added++) {
    await page.getByRole('button', { name: 'Aggiungi punto al centro' }).click()
  }
}

function waypointLabels(page: Page): Promise<string[]> {
  return page
    .getByRole('list', { name: 'Tappe del percorso' })
    .getByRole('combobox')
    .evaluateAll((fields) => fields.map((field) => (field as HTMLInputElement).value))
}

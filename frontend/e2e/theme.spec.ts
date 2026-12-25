import { expect, test, type Page } from '@playwright/test'
import { interceptPlannerApis } from './fixtures/plannerApis'

// WCAG 2.1 AA (1.4.3): contrasto minimo del testo di dimensione normale.
const MIN_TEXT_CONTRAST = 4.5

test.beforeEach(async ({ page }) => {
  await interceptPlannerApis(page)
  await page.goto('/')
})

test('uses the light theme with the HeroUI design tokens', async ({ page }) => {
  const root = page.locator('html')

  await expect(root).toHaveAttribute('data-theme', 'light')
  expect(await root.evaluate((element) => getComputedStyle(element).getPropertyValue('--accent'))).not.toBe('')
})

test('the text on accent and danger backgrounds has at least AA contrast', async ({ page }) => {
  const accent = await textContrastOn(page, 'accent')
  const danger = await textContrastOn(page, 'danger')

  expect(Math.min(accent, danger)).toBeGreaterThanOrEqual(MIN_TEXT_CONTRAST)
})

// WCAG 1.4.11: senza bordo un'opzione non scelta e un campo vuoto non si riconoscono come controlli.
test('fields and unselected radio buttons have a visible border', async ({ page }) => {
  await expect(page.getByRole('radiogroup', { name: "Data dell'uscita" })).toBeVisible()

  const borderWidths = await page
    .locator('[data-slot="input"], [data-slot="radio-control"]')
    .evaluateAll((controls) => controls.map((control) => parseFloat(getComputedStyle(control).borderTopWidth)))

  expect(Math.min(...borderWidths)).toBeGreaterThanOrEqual(1)
})

// FR-007: i controlli di HeroUI si riconoscono dall'attributo `data-slot`; gli `input` nascosti stanno dentro uno di essi.
test('every control outside the map comes from the component library', async ({ page }) => {
  await expect(page.getByRole('region', { name: 'Bollettino' })).toBeVisible()

  const nativeControls = await page
    .locator('button, input, a')
    .evaluateAll((controls) =>
      controls
        .filter((control) => control.closest('.route-map') === null && control.closest('[data-slot]') === null)
        .map((control) => control.outerHTML),
    )

  expect(nativeControls).toEqual([])
})

// Il browser converte oklch in sRGB: si legge il pixel disegnato, poi si applica la formula di WCAG.
function textContrastOn(page: Page, token: string): Promise<number> {
  return page.evaluate((name) => {
    const styles = getComputedStyle(document.documentElement)
    const context = new OffscreenCanvas(1, 1).getContext('2d')
    if (context === null) {
      throw new Error('Canvas 2D non disponibile.')
    }
    const luminanceOf = (variable: string) => {
      context.fillStyle = styles.getPropertyValue(variable)
      context.fillRect(0, 0, 1, 1)
      const [red = 0, green = 0, blue = 0] = [...context.getImageData(0, 0, 1, 1).data].map((channel) => {
        const value = channel / 255
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * red + 0.7152 * green + 0.0722 * blue
    }
    const luminances = [luminanceOf(`--${name}`), luminanceOf(`--${name}-foreground`)]
    return (Math.max(...luminances) + 0.05) / (Math.min(...luminances) + 0.05)
  }, token)
}

import { join } from 'node:path'
import type { Page } from '@playwright/test'

const FIXTURES = import.meta.dirname
const BLANK_TILE = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

const PLACES = [
  { name: 'Ortisei', detail: 'Bolzano, Italia', position: { latitude: 46.5752, longitude: 11.6721 } },
  { name: 'Rifugio Puez', detail: 'Badia, Italia', position: { latitude: 46.5894, longitude: 11.8203 } },
]

export const HEALTHY_REPORT = {
  status: 'healthy',
  checkedAt: '2026-12-22T08:00:00+00:00',
  components: [{ name: 'database', status: 'healthy' }],
}

// API del pianificatore e tile della mappa intercettate: i test non dipendono dal backend né dalla rete.
export async function interceptPlannerApis(page: Page) {
  await page.route('**/api/health', (route) => route.fulfill({ json: HEALTHY_REPORT }))
  await page.route('**/api/outing-dates', (route) => route.fulfill({ path: join(FIXTURES, 'outing-dates.json') }))
  await page.route('**/api/route-assessments', (route) =>
    route.fulfill({ path: join(FIXTURES, 'route-assessment.json') }),
  )
  await page.route('**/api/places?*', (route) => {
    const text = new URL(route.request().url()).searchParams.get('text') ?? ''
    return route.fulfill({ json: { places: PLACES.filter((place) => place.name.startsWith(text)) } })
  })
  await page.route('**/tile.opentopomap.org/**', (route) =>
    route.fulfill({ contentType: 'image/png', body: BLANK_TILE }),
  )
}

import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { OutingDates, RouteAssessment, SegmentAssessment } from './api/types'
import { RoutePlanner } from './RoutePlanner'
import type { AssessRoute } from './useRouteAssessment'

const BULLETIN = {
  sourceName: 'Euregio Tirolo – Alto Adige – Trentino',
  sourceUrl: 'https://avalanche.report/bulletin/2026-12-22',
  license: 'CC BY 4.0',
  publishedAt: '2026-12-21T16:00:00+00:00',
  validFrom: '2026-12-21T16:00:00+00:00',
  validUntil: '2026-12-22T16:00:00+00:00',
  isExpired: false,
}

const OUTING_DATES: OutingDates = {
  proposedDate: '2026-12-22',
  dates: [
    { date: '2026-12-22', bulletin: BULLETIN },
    { date: '2026-12-23', bulletin: null },
  ],
}

const MAP_CENTER = { latitude: 46.5, longitude: 11.35 }
const ARROW_UP_KEY_CODE = 38
const ASSESSED_STATUS = 'Valutazione pronta: 1 tratti critici, 0 da valutare.'

const CRITICAL_SEGMENT: SegmentAssessment = {
  index: 0,
  start: MAP_CENTER,
  end: MAP_CENTER,
  distanceFromStartMeters: 0,
  lengthMeters: 50,
  level: 'critical',
  regionId: 'IT-32-BZ-01',
  regionName: 'Tessa',
  terrain: { elevationMeters: 2400, slopeDegrees: 35, aspect: 'NE' },
  dangerLevel: { value: 3, label: 'marcato' },
  dangerLevelPeriod: 'allDay',
  matchedProblems: [],
  dangerVariesDuringDay: false,
  usesTreelineEstimate: false,
  isDiffuseHighDanger: false,
  unavailabilityReason: null,
}

const ASSESSMENT: RouteAssessment = {
  outingDate: '2026-12-22',
  bulletin: BULLETIN,
  segments: [CRITICAL_SEGMENT],
  summary: {
    lengthMeters: 50,
    ascentMeters: 40,
    maxElevationMeters: 2400,
    highestDangerLevel: { value: 3, label: 'marcato' },
    countsByLevel: { critical: 1, toEvaluate: 0, noMatch: 0, dataUnavailable: 0 },
  },
  equipment: {
    mandatory: ['avalancheTransceiver', 'shovel', 'probe'],
    suggestions: [{ item: 'airbagPack', motivatedBy: ['windSlab'] }],
    advice: [],
    ignoresUnavailableSegments: false,
  },
  attributions: [],
}

describe('RoutePlanner', () => {
  it('selects the proposed date and shows bulletin info', async () => {
    renderPlanner()

    expect(await screen.findByRole('radio', { name: /^Oggi/ })).toBeChecked()
    expect(within(screen.getByRole('region', { name: 'Bollettino' })).getByText(/Licenza CC BY 4.0/)).toBeInTheDocument()
  })

  it('assesses the route after two points and shows status, summary and flagged segments', async () => {
    const assessRoute = assessingRoute()
    renderPlanner(assessRoute)
    await screen.findByRole('radio', { name: /^Oggi/ })

    await addPointsAtCenter(2)

    const evaluation = screen.getByRole('region', { name: 'Valutazione del percorso' })
    expect(await within(evaluation).findByText(ASSESSED_STATUS)).toBeInTheDocument()
    expect(within(evaluation).getByText(/^0,1 km · dislivello \+40 m/)).toBeInTheDocument()
    expect(within(evaluation).getByRole('list', { name: 'Tratti segnalati' })).toBeInTheDocument()
    expect(assessRoute).toHaveBeenCalledWith(
      { outingDate: '2026-12-22', points: [MAP_CENTER, MAP_CENTER] },
      expect.any(AbortSignal),
    )
  })

  it('re-assesses when the date changes', async () => {
    const assessRoute = assessingRoute()
    renderPlanner(assessRoute)
    await screen.findByRole('radio', { name: /^Oggi/ })
    await addPointsAtCenter(2)
    await screen.findByText(ASSESSED_STATUS)

    await userEvent.click(screen.getByRole('radio', { name: /^Domani/ }))

    await waitFor(() => {
      expect(assessRoute).toHaveBeenLastCalledWith(
        { outingDate: '2026-12-23', points: [MAP_CENTER, MAP_CENTER] },
        expect.any(AbortSignal),
      )
    })
  })

  it('shows the route-too-long message', async () => {
    renderPlanner(vi.fn<AssessRoute>().mockResolvedValue({ kind: 'rejected', errorCode: 'route-too-long' }))
    await screen.findByRole('radio', { name: /^Oggi/ })

    await addPointsAtCenter(2)

    expect(await screen.findByText('Il percorso supera i 30 km. Accorcialo per valutarlo.')).toBeInTheDocument()
  })

  it('Enter on the map adds a point to the route', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })

    map.focus()
    await userEvent.keyboard('{Enter}')

    expect(pointItems()).toEqual(['Punto 1: 46.50000, 11.35000'])
  })

  it('"Annulla ultimo punto" removes the last point', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })
    await addPointsAtCenter(2)

    await userEvent.click(screen.getByRole('button', { name: 'Annulla ultimo punto' }))

    expect(pointItems()).toEqual(['Punto 1: 46.50000, 11.35000'])
  })

  it('"Cancella percorso" removes every point', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })
    await addPointsAtCenter(2)

    await userEvent.click(screen.getByRole('button', { name: 'Cancella percorso' }))

    expect(pointItems()).toEqual([])
  })

  it('adds the point at the current map center after the map moves', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })

    panMapNorth(map)
    await addPointsAtCenter(1)

    expect(latitudeOf(pointItems()[0])).toBeGreaterThan(MAP_CENTER.latitude)
  })

  it('"Sposta al centro della mappa" moves the point under the crosshair', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(1)

    panMapNorth(map)
    await userEvent.click(screen.getByRole('button', { name: 'Sposta al centro della mappa' }))

    expect(latitudeOf(pointItems()[0])).toBeGreaterThan(MAP_CENTER.latitude)
  })

  it('"Rimuovi" removes that point', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(1)
    panMapNorth(map)
    await addPointsAtCenter(1)

    await userEvent.click(screen.getAllByRole('button', { name: 'Rimuovi' })[0] as HTMLElement)

    expect(pointItems()).toHaveLength(1)
    expect(latitudeOf(pointItems()[0])).toBeGreaterThan(MAP_CENTER.latitude)
  })

  it('draws the route points and the assessed segments on the map', async () => {
    const { container } = renderPlanner()
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(2)

    await waitFor(() => {
      expect(container.querySelectorAll('path.route-segment')).toHaveLength(1)
    })
    expect(container.querySelectorAll('.route-point')).toHaveLength(2)
  })

  it('shows legend, slopes-above limit and attributions in the evaluation', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })

    const evaluation = screen.getByRole('region', { name: 'Valutazione del percorso' })
    expect(within(evaluation).getByRole('list', { name: 'Legenda' })).toBeInTheDocument()
    expect(within(evaluation).getByText(/non i pendii sovrastanti/)).toBeInTheDocument()
    expect(within(evaluation).getByRole('list', { name: 'Attribuzioni' })).toBeInTheDocument()
  })

  it('explains why some segments have no data', async () => {
    const withoutData = { ...CRITICAL_SEGMENT, index: 1, level: 'dataUnavailable', unavailabilityReason: 'terrainMissing' } as const
    const assessment = { ...ASSESSMENT, segments: [CRITICAL_SEGMENT, withoutData] }
    renderPlanner(vi.fn<AssessRoute>().mockResolvedValue({ kind: 'assessed', assessment }))
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(2)

    expect(await screen.findByText('Dati del terreno non disponibili.')).toBeInTheDocument()
  })

  it('shows the equipment after the assessment', async () => {
    renderPlanner()
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(2)

    const equipment = await screen.findByRole('region', { name: 'Attrezzatura' })
    expect(within(equipment).getByText('Zaino airbag — per: neve ventata')).toBeInTheDocument()
  })

  it('"Mostra sulla mappa" focuses the group on the map', async () => {
    const { container } = renderPlanner()
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(2)

    await userEvent.click(await screen.findByRole('button', { name: 'Mostra sulla mappa' }))

    expect(container.querySelectorAll('path.route-segment-highlight')).toHaveLength(1)
  })
})

function assessingRoute() {
  return vi.fn<AssessRoute>().mockResolvedValue({ kind: 'assessed', assessment: ASSESSMENT })
}

function renderPlanner(assessRoute: AssessRoute = assessingRoute()) {
  return render(<RoutePlanner loadOutingDates={() => Promise.resolve(OUTING_DATES)} assessRoute={assessRoute} />)
}

async function addPointsAtCenter(count: number) {
  for (let added = 0; added < count; added++) {
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi punto al centro' }))
  }
}

// Leaflet sposta la mappa solo con la mappa a fuoco e legge solo `keyCode`, che user-event lascia a 0.
function panMapNorth(map: HTMLElement) {
  map.focus()
  fireEvent.keyDown(map, { key: 'ArrowUp', keyCode: ARROW_UP_KEY_CODE })
}

function latitudeOf(pointText: string | null | undefined): number {
  const latitude = /^Punto \d+: (?<latitude>[\d.]+),/.exec(pointText ?? '')?.groups?.latitude
  return Number(latitude)
}

function pointItems(): (string | null)[] {
  const list = screen.getByRole('list', { name: 'Punti del percorso' })
  return within(list)
    .queryAllByRole('listitem')
    .map((item) => item.querySelector('span')?.textContent ?? null)
}

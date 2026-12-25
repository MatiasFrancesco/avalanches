import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OutingDates, Place, RouteAssessment, SegmentAssessment } from './api/types'
import { RoutePlanner } from './RoutePlanner'
// Le finestre si caricano in differita: averle già pronte toglie dai test il tempo del primo caricamento.
import './saved-routes/SavedRoutesDialog'
import './saved-routes/SaveRouteDialog'
import { createSavedRouteStore } from './saved-routes/savedRouteStore'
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
const PLACES: Place[] = [
  { name: 'Ortisei', detail: 'Alto Adige, Italia', position: { latitude: 46.5744, longitude: 11.6719 } },
  { name: 'Rifugio Puez', detail: 'Badia, Italia', position: { latitude: 46.5894, longitude: 11.8203 } },
]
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

const SAVED_ROUTE_STORE = createSavedRouteStore(() => localStorage)

describe('RoutePlanner', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('gathers waypoints, date, bulletin and evaluation in the path panel, in this order', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })

    const panel = within(screen.getByRole('region', { name: 'Costruisci il tuo percorso' }))

    const sections = [
      panel.getByRole('heading', { level: 2, name: 'Costruisci il tuo percorso' }),
      panel.getByRole('list', { name: 'Tappe del percorso' }),
      panel.getByRole('radiogroup', { name: "Data dell'uscita" }),
      panel.getByRole('region', { name: 'Bollettino' }),
      panel.getByRole('region', { name: 'Valutazione del percorso' }),
    ]
    expect(sections.toSorted(byDocumentOrder)).toEqual(sections)
  })

  it('nests the section headings under the title of the panel', async () => {
    renderPlanner()
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(2)
    await screen.findByText(ASSESSED_STATUS)

    expect(headingNames(3)).toEqual(['Legenda', 'Bollettino', 'Valutazione del percorso', 'Attrezzatura'])
    expect(headingNames(4)).toEqual(['Obbligatoria', 'Consigliata'])
  })

  it('shows the legend between two separators even without a route', () => {
    renderPlanner()

    const [before, after] = screen.getAllByRole('separator')
    const legend = [
      before,
      screen.getByRole('heading', { level: 3, name: 'Legenda' }),
      screen.getByRole('list', { name: 'Legenda' }),
      after,
    ] as Element[]
    expect(legend.toSorted(byDocumentOrder)).toEqual(legend)
  })

  it('selects the proposed date and shows bulletin info', async () => {
    renderPlanner()

    expect(await screen.findByRole('radio', { name: /^Oggi/ })).toBeChecked()
    expect(within(screen.getByRole('region', { name: 'Bollettino' })).getByText(/Licenza CC BY 4.0/)).toBeInTheDocument()
  })

  it('starts with one empty waypoint', () => {
    renderPlanner()

    const waypoints = screen.getByRole('list', { name: 'Tappe del percorso' })
    expect(within(waypoints).getByRole('combobox', { name: 'Tappa 1' })).toHaveValue('')
  })

  it('a point added at the map center fills the first empty waypoint', async () => {
    renderPlanner()

    await addPointsAtCenter(1)

    expect(waypointLabels()).toEqual(['46.50000, 11.35000'])
  })

  it('lists the route only as waypoints, not as separate points', () => {
    renderPlanner()

    expect(screen.queryByRole('list', { name: 'Punti del percorso' })).not.toBeInTheDocument()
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

  it('assesses the route between two waypoints chosen by name', async () => {
    const assessRoute = assessingRoute()
    renderPlanner(assessRoute)
    await screen.findByRole('radio', { name: /^Oggi/ })

    await choosePlace('Tappa 1', 'Ortisei')
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi tappa' }))
    await choosePlace('Tappa 2', 'Rifugio Puez')

    await waitFor(() => {
      expect(assessRoute).toHaveBeenCalledWith(
        { outingDate: '2026-12-22', points: PLACES.map((place) => place.position) },
        expect.any(AbortSignal),
      )
    })
  })

  it('moves the map to the waypoint placed from the panel', async () => {
    renderPlanner()
    await screen.findByRole('region', { name: 'Mappa del percorso' })

    await choosePlace('Tappa 1', 'Ortisei')
    await addPointsAtCenter(1)

    expect(parseFloat(waypointLabels()[1] ?? '')).toBeCloseTo(46.5744, 2)
  })

  it('credits the sources of the place search, with links', () => {
    renderPlanner()

    const credits = screen.getByText(/^Ricerca:/)
    expect(credits).toHaveTextContent('Ricerca: Powered by Geoapify · © contributori OpenStreetMap')
    expect(within(credits).getByRole('link', { name: 'Powered by Geoapify' })).toHaveAttribute(
      'href',
      'https://www.geoapify.com/',
    )
    expect(within(credits).getByRole('link', { name: '© contributori OpenStreetMap' })).toHaveAttribute(
      'href',
      'https://www.openstreetmap.org/copyright',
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

    expect(waypointLabels()).toEqual(['46.50000, 11.35000'])
  })

  it('"Annulla ultimo punto" removes the last point', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })
    await addPointsAtCenter(2)

    await userEvent.click(screen.getByRole('button', { name: 'Annulla ultimo punto' }))

    expect(waypointLabels()).toEqual(['46.50000, 11.35000'])
  })

  it('"Cancella percorso" leaves one empty waypoint', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })
    await addPointsAtCenter(2)

    await userEvent.click(screen.getByRole('button', { name: 'Cancella percorso' }))

    expect(waypointLabels()).toEqual([''])
  })

  it('adds the point at the current map center after the map moves', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })

    panMapNorth(map)
    await addPointsAtCenter(1)

    expect(parseFloat(waypointLabels()[0] ?? '')).toBeGreaterThan(MAP_CENTER.latitude)
  })

  it('"Sposta la tappa 1 al centro della mappa" moves that waypoint under the crosshair', async () => {
    renderPlanner()
    const map = await screen.findByRole('region', { name: 'Mappa del percorso' })
    await addPointsAtCenter(1)

    panMapNorth(map)
    await userEvent.click(screen.getByRole('button', { name: 'Sposta la tappa 1 al centro della mappa' }))

    expect(parseFloat(waypointLabels()[0] ?? '')).toBeGreaterThan(MAP_CENTER.latitude)
  })

  it('"Rimuovi la tappa 1" removes that waypoint', async () => {
    renderPlanner()
    await addPointsAtCenter(1)

    await userEvent.click(screen.getByRole('button', { name: 'Rimuovi la tappa 1' }))

    expect(waypointLabels()).toEqual([''])
  })

  it('"Aggiungi tappa" adds an empty waypoint', async () => {
    renderPlanner()
    await addPointsAtCenter(1)

    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi tappa' }))

    expect(waypointLabels()).toEqual(['46.50000, 11.35000', ''])
  })

  it('"Aggiungi tappa" focuses the new waypoint, which the next point on the map fills', async () => {
    renderPlanner()
    await addPointsAtCenter(1)

    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi tappa' }))
    expect(screen.getByRole('combobox', { name: 'Tappa 2' })).toHaveFocus()
    await addPointsAtCenter(1)

    expect(waypointLabels()).toEqual(['46.50000, 11.35000', '46.50000, 11.35000'])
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

  it('shows slopes-above limit and attributions in the evaluation', async () => {
    renderPlanner()
    await screen.findByRole('radio', { name: /^Oggi/ })

    const evaluation = screen.getByRole('region', { name: 'Valutazione del percorso' })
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

  it('saves the route from the bottom of the path panel', async () => {
    renderPlanner()
    await addPointsAtCenter(2)

    const panel = within(screen.getByRole('region', { name: 'Costruisci il tuo percorso' }))
    await userEvent.click(panel.getByRole('button', { name: 'Salva' }))
    await userEvent.type(await screen.findByRole('textbox', { name: 'Nome del percorso' }), '{Enter}')

    expect(await panel.findByText(/^Percorso «.+» salvato su questo dispositivo\.$/)).toBeInTheDocument()
  })

  it('opens a saved route, shows it on the map and assesses it with the date chosen now', async () => {
    const [start, end] = PLACES.map(({ name, position }) => ({ position, placeName: name }))
    SAVED_ROUTE_STORE.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [start!, end!] })
    const assessRoute = assessingRoute()
    renderPlanner(assessRoute)
    await screen.findByRole('region', { name: 'Mappa del percorso' })
    await userEvent.click(await screen.findByRole('radio', { name: /^Domani/ }))

    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Apri Giro del Puez' }))

    expect(waypointLabels()).toEqual(['Ortisei', 'Rifugio Puez'])
    await waitFor(() => {
      expect(assessRoute).toHaveBeenLastCalledWith(
        { outingDate: '2026-12-23', points: PLACES.map((place) => place.position) },
        expect.any(AbortSignal),
      )
    })
    await addPointsAtCenter(1)
    expect(parseFloat(waypointLabels()[2] ?? '')).toBeCloseTo(46.58, 1)
  })

  it('"Cancella percorso" starts a new route, no longer the one that was open', async () => {
    renderPlanner()
    await addPointsAtCenter(2)
    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
    const nameField = await screen.findByRole('textbox', { name: 'Nome del percorso' })
    await userEvent.clear(nameField)
    await userEvent.type(nameField, 'Giro del Puez{Enter}')

    await userEvent.click(screen.getByRole('button', { name: 'Cancella percorso' }))
    await addPointsAtCenter(2)
    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))

    expect(await screen.findByRole('textbox', { name: 'Nome del percorso' })).not.toHaveValue('Giro del Puez')
  })
})

function assessingRoute() {
  return vi.fn<AssessRoute>().mockResolvedValue({ kind: 'assessed', assessment: ASSESSMENT })
}

function renderPlanner(assessRoute: AssessRoute = assessingRoute()) {
  return render(
    <RoutePlanner
      loadOutingDates={() => Promise.resolve(OUTING_DATES)}
      assessRoute={assessRoute}
      findPlaces={(text) => Promise.resolve({ kind: 'found', places: PLACES.filter((place) => place.name === text) })}
      savedRouteStore={SAVED_ROUTE_STORE}
    />,
  )
}

async function choosePlace(field: string, placeName: string) {
  await userEvent.type(screen.getByRole('combobox', { name: field }), placeName)
  await userEvent.click(await screen.findByRole('option', { name: new RegExp(`^${placeName}`) }))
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

function byDocumentOrder(first: Element, second: Element): number {
  return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
}

function headingNames(level: number): (string | null)[] {
  return screen.queryAllByRole('heading', { level }).map((heading) => heading.textContent)
}

function waypointLabels(): string[] {
  const list = screen.getByRole('list', { name: 'Tappe del percorso' })
  return within(list)
    .getAllByRole<HTMLInputElement>('combobox')
    .map((field) => field.value)
}
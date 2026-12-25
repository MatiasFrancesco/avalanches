import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { AttentionLevel, SegmentAssessment } from '../api/types'
import { LEVEL_STYLES } from '../levelStyles'
import { RouteMap } from './RouteMap'

describe('RouteMap', () => {
  it('renders a focusable region named "Mappa del percorso" with a crosshair', () => {
    const { container } = renderRouteMap()

    expect(mapRegion()).toHaveAttribute('tabindex', '0')
    expect(container.querySelector('.route-map__crosshair')).toBeInTheDocument()
  })

  it('Enter adds a point at the map center', async () => {
    const onAddPoint = vi.fn()
    renderRouteMap({ onAddPoint })

    mapRegion().focus()
    await userEvent.keyboard('{Enter}')

    expect(onAddPoint).toHaveBeenCalledWith({ latitude: 46.5, longitude: 11.35 })
  })

  it('clicking the map adds a point', () => {
    const onAddPoint = vi.fn()
    renderRouteMap({ onAddPoint })

    fireEvent.click(mapRegion())

    expect(onAddPoint).toHaveBeenCalledOnce()
  })

  it('renders a draggable marker for each placed waypoint', () => {
    const waypoints = [
      { id: 0, position: { latitude: 46.5, longitude: 11.35 }, placeName: null },
      { id: 1, position: { latitude: 46.51, longitude: 11.36 }, placeName: null },
    ]

    const { container } = renderRouteMap({ waypoints })

    const markers = [...container.querySelectorAll('.route-point')]
    expect(markers.map((marker) => marker.getAttribute('title'))).toEqual(['Tappa 1', 'Tappa 2'])
    expect(markers.every((marker) => marker.classList.contains('leaflet-marker-draggable'))).toBe(true)
  })

  it('numbers the markers like the waypoints and draws none for the empty ones', () => {
    const waypoints = [
      { id: 5, position: null, placeName: null },
      { id: 6, position: { latitude: 46.51, longitude: 11.36 }, placeName: null },
    ]

    const { container } = renderRouteMap({ waypoints })

    const markers = [...container.querySelectorAll('.route-point')]
    expect(markers.map((marker) => marker.textContent)).toEqual(['2'])
  })

  it('renders one polyline per segment with the style of its level', () => {
    const { container } = renderRouteMap({ segments: [segment(0, 'critical'), segment(1, 'toEvaluate')] })

    const paths = [...container.querySelectorAll('path.route-segment')]
    expect(paths.map((path) => [path.getAttribute('stroke'), path.getAttribute('stroke-width')])).toEqual([
      [LEVEL_STYLES.critical.color, String(LEVEL_STYLES.critical.weight)],
      [LEVEL_STYLES.toEvaluate.color, String(LEVEL_STYLES.toEvaluate.weight)],
    ])
  })

  it('highlights the segments of the focused group', () => {
    const segments = [segment(0, 'noMatch'), segment(1, 'critical'), segment(2, 'critical')]
    const focusedGroup = { segments: segments.slice(1), startMeters: 50, endMeters: 150 }

    const { container } = renderRouteMap({ segments, focusedGroup })

    expect(container.querySelectorAll('path.route-segment-highlight')).toHaveLength(2)
  })

  it('draws the highlight below the segments when the group is focused later', () => {
    const segments = [segment(0, 'critical')]
    const { container, rerender } = renderRouteMap({ segments })

    rerender(
      <RouteMap
        onAddPoint={() => {}}
        onMoveWaypoint={() => {}}
        onCenterChange={() => {}}
        segments={segments}
        focusedGroup={{ segments, startMeters: 0, endMeters: 50 }}
      />,
    )

    const highlight = container.querySelector('path.route-segment-highlight')
    const segmentLine = container.querySelector('path.route-segment')
    expect(highlight?.compareDocumentPosition(segmentLine as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('centers the map on the focused group', async () => {
    const onAddPoint = vi.fn()
    const segments = [segment(0, 'noMatch'), segment(1, 'critical'), segment(2, 'critical')]
    renderRouteMap({ onAddPoint, segments, focusedGroup: { segments: segments.slice(1), startMeters: 50, endMeters: 150 } })

    mapRegion().focus()
    await userEvent.keyboard('{Enter}')

    const center = onAddPoint.mock.lastCall?.[0] as { latitude: number; longitude: number }
    expect(center.latitude).toBeCloseTo(46.501, 5)
    expect(center.longitude).toBeCloseTo(11.35, 5)
  })

  it('centers the map on the requested points', async () => {
    const onAddPoint = vi.fn()
    renderRouteMap({ onAddPoint, focusedPoints: [{ latitude: 46.9, longitude: 11.1 }] })

    mapRegion().focus()
    await userEvent.keyboard('{Enter}')

    const center = onAddPoint.mock.lastCall?.[0] as { latitude: number; longitude: number }
    expect(center.latitude).toBeCloseTo(46.9, 2)
    expect(center.longitude).toBeCloseTo(11.1, 2)
  })

  it('keeps the surroundings visible when a single point is requested', () => {
    const { container } = renderRouteMap({ focusedPoints: [{ latitude: 46.9, longitude: 11.1 }] })

    expect(Math.max(...tileLevels(container))).toBe(14)
  })

  it('does not zoom past the last level of the background map', () => {
    const segments = [segment(0, 'critical')]

    const { container } = renderRouteMap({ segments, focusedGroup: { segments, startMeters: 0, endMeters: 50 } })

    expect(Math.max(...tileLevels(container))).toBe(17)
  })

  it('shows the OpenTopoMap attribution', () => {
    renderRouteMap()

    expect(
      within(mapRegion()).getByText(/Dati: © contributori OpenStreetMap, SRTM \| Stile: © OpenTopoMap \(CC-BY-SA\)/),
    ).toBeInTheDocument()
  })
})

function renderRouteMap(overrides: Partial<ComponentProps<typeof RouteMap>> = {}) {
  return render(<RouteMap onAddPoint={() => {}} onMoveWaypoint={() => {}} onCenterChange={() => {}} {...overrides} />)
}

function tileLevels(container: HTMLElement): number[] {
  return [...container.querySelectorAll('img.leaflet-tile')].map((tile) =>
    Number(new URL(tile.getAttribute('src') ?? '').pathname.split('/')[1]),
  )
}

function mapRegion() {
  return screen.getByRole('region', { name: 'Mappa del percorso' })
}

function segment(index: number, level: AttentionLevel): SegmentAssessment {
  const startLatitude = 46.5 + index * 0.0005
  return {
    index,
    start: { latitude: startLatitude, longitude: 11.35 },
    end: { latitude: startLatitude + 0.0005, longitude: 11.35 },
    distanceFromStartMeters: index * 50,
    lengthMeters: 50,
    level,
    regionId: 'IT-32-BZ-01',
    regionName: 'Tessa',
    terrain: null,
    dangerLevel: null,
    dangerLevelPeriod: null,
    matchedProblems: [],
    dangerVariesDuringDay: false,
    usesTreelineEstimate: false,
    isDiffuseHighDanger: false,
    unavailabilityReason: null,
  }
}

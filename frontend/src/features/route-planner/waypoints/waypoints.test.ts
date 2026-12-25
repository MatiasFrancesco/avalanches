import { describe, expect, it } from 'vitest'
import {
  addEmptyWaypoint,
  addPoint,
  clearWaypoints,
  INITIAL_WAYPOINTS,
  moveWaypoint,
  placeWaypoint,
  removeWaypoint,
  replaceWaypoints,
  routePoints,
  undoLastPoint,
  type Waypoint,
} from './waypoints'

const RIFUGIO = { latitude: 46.5, longitude: 11.3 }
const PASSO = { latitude: 46.51, longitude: 11.31 }
const CIMA = { latitude: 46.52, longitude: 11.32 }

describe('waypoints', () => {
  it('a new route starts with one empty waypoint', () => {
    expect(INITIAL_WAYPOINTS).toEqual([{ id: 0, position: null, placeName: null }])
  })

  it('addPoint fills the first empty waypoint', () => {
    const waypoints = [placed(0, RIFUGIO), empty(1), empty(2)]

    expect(addPoint(waypoints, CIMA)).toEqual([placed(0, RIFUGIO), placed(1, CIMA), empty(2)])
  })

  it('addPoint appends a waypoint when none is empty', () => {
    const waypoints = [placed(0, RIFUGIO), placed(1, PASSO)]

    expect(addPoint(waypoints, CIMA)).toEqual([...waypoints, placed(2, CIMA)])
  })

  it('addEmptyWaypoint appends an empty waypoint', () => {
    expect(addEmptyWaypoint([placed(0, RIFUGIO)])).toEqual([placed(0, RIFUGIO), empty(1)])
  })

  it('addEmptyWaypoint changes nothing when the last waypoint is already empty', () => {
    const waypoints = [placed(0, RIFUGIO), empty(1)]

    expect(addEmptyWaypoint(waypoints)).toEqual(waypoints)
  })

  it('moveWaypoint sets the position of that waypoint and clears its place name', () => {
    const waypoints = [placed(0, RIFUGIO, 'Rifugio Puez'), placed(1, PASSO, 'Passo Gardena')]

    expect(moveWaypoint(waypoints, 1, CIMA)).toEqual([placed(0, RIFUGIO, 'Rifugio Puez'), placed(1, CIMA)])
  })

  it('placeWaypoint sets the position and the place name of that waypoint only', () => {
    const waypoints = [placed(0, RIFUGIO), empty(1)]

    expect(placeWaypoint(waypoints, 1, { position: CIMA, placeName: 'Ortisei' })).toEqual([
      placed(0, RIFUGIO),
      placed(1, CIMA, 'Ortisei'),
    ])
  })

  it('removeWaypoint removes that waypoint', () => {
    expect(removeWaypoint([placed(0, RIFUGIO), placed(1, PASSO)], 0)).toEqual([placed(1, PASSO)])
  })

  it('removeWaypoint leaves a new empty waypoint when it removes the only one', () => {
    expect(removeWaypoint([placed(4, RIFUGIO)], 4)).toEqual([empty(5)])
  })

  it('undoLastPoint removes the last waypoint that has a position', () => {
    const waypoints = [placed(0, RIFUGIO), placed(1, PASSO), empty(2)]

    expect(undoLastPoint(waypoints)).toEqual([placed(0, RIFUGIO), empty(2)])
  })

  it('clearWaypoints leaves one new empty waypoint', () => {
    expect(clearWaypoints([placed(0, RIFUGIO), empty(1)])).toEqual([empty(2)])
  })

  it('replaceWaypoints puts the given places in the route, none confused with the waypoints they replace', () => {
    const places = [
      { position: CIMA, placeName: 'Ortisei' },
      { position: PASSO, placeName: null },
    ]

    expect(replaceWaypoints([placed(0, RIFUGIO), empty(3)], places)).toEqual([
      placed(4, CIMA, 'Ortisei'),
      placed(5, PASSO),
    ])
  })

  it('routePoints are the positions of the waypoints that have one, in order', () => {
    expect(routePoints([placed(3, PASSO), empty(1), placed(2, RIFUGIO)])).toEqual([PASSO, RIFUGIO])
  })
})

function empty(id: number): Waypoint {
  return { id, position: null, placeName: null }
}

function placed(id: number, position: Waypoint['position'], placeName: string | null = null): Waypoint {
  return { id, position, placeName }
}

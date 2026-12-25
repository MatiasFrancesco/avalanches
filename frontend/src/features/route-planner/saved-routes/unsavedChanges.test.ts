import { describe, expect, it } from 'vitest'
import type { WaypointLocation } from '../waypoints/waypoints'
import { hasUnsavedChanges } from './unsavedChanges'

const ORTISEI = { position: { latitude: 46.5752, longitude: 11.6721 }, placeName: 'Ortisei' }
const PUEZ = { position: { latitude: 46.5894, longitude: 11.8203 }, placeName: 'Rifugio Puez' }

describe('hasUnsavedChanges', () => {
  it.each<[string, WaypointLocation[]]>([
    ['the position of a waypoint', [ORTISEI, { ...PUEZ, position: { latitude: 46.6, longitude: 11.8203 } }]],
    ['the order of the waypoints', [PUEZ, ORTISEI]],
    ['the name of a waypoint', [ORTISEI, { ...PUEZ, placeName: null }]],
  ])('is true after changing %s', (_change, current) => {
    expect(hasUnsavedChanges(current, [ORTISEI, PUEZ])).toBe(true)
  })

  it('is false right after saving or opening the route', () => {
    expect(hasUnsavedChanges([{ ...ORTISEI }, { ...PUEZ }], [ORTISEI, PUEZ])).toBe(false)
  })

  it('is false without placed waypoints: there is nothing to lose', () => {
    expect(hasUnsavedChanges([], [ORTISEI, PUEZ])).toBe(false)
  })
})

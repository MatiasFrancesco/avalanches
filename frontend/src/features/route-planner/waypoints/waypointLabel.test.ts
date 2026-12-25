import { describe, expect, it } from 'vitest'
import { waypointLabel } from './waypointLabel'

const POSITION = { latitude: 46.50072, longitude: 11.3 }

describe('waypointLabel', () => {
  it('is the coordinates with five decimals', () => {
    expect(waypointLabel({ id: 0, position: POSITION, placeName: null })).toBe('46.50072, 11.30000')
  })

  it('is the place name when the waypoint has one', () => {
    expect(waypointLabel({ id: 0, position: POSITION, placeName: 'Ortisei' })).toBe('Ortisei')
  })

  it('is empty for an empty waypoint', () => {
    expect(waypointLabel({ id: 0, position: null, placeName: null })).toBe('')
  })
})

import { describe, expect, it } from 'vitest'
import { parseWaypointText } from './parseWaypointText'

describe('parseWaypointText', () => {
  it.each(['46.61, 11.35', '46.61 11.35', '46.61;11.35', '46.61,11.35', '  46.61 , 11.35  '])(
    'reads "%s" as latitude and longitude',
    (text) => {
      expect(parseWaypointText(text)).toEqual({
        kind: 'coordinates',
        position: { latitude: 46.61, longitude: 11.35 },
      })
    },
  )

  it('reads whole degrees when a space follows the comma', () => {
    expect(parseWaypointText('46, 11')).toEqual({
      kind: 'coordinates',
      position: { latitude: 46, longitude: 11 },
    })
  })

  it('does not read "46,11" as coordinates, because it could be a single decimal number', () => {
    expect(parseWaypointText('46,11')).toEqual({ kind: 'placeText', text: '46,11' })
  })

  it.each(['95, 11', '46, 181', '-90.1 11', '46 -180.1'])('reports "%s" as out of range', (text) => {
    expect(parseWaypointText(text)).toEqual({ kind: 'outOfRange' })
  })

  it.each(['', 'Or', ' Or '])('reports "%s" as too short to search', (text) => {
    expect(parseWaypointText(text)).toEqual({ kind: 'tooShort' })
  })

  it.each(['46,61 11,35', '46,61; 11,35'])('reads "%s" with the decimal comma', (text) => {
    expect(parseWaypointText(text)).toEqual({
      kind: 'coordinates',
      position: { latitude: 46.61, longitude: 11.35 },
    })
  })
})

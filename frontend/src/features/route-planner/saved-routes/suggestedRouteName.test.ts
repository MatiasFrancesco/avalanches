import { describe, expect, it } from 'vitest'
import { suggestedRouteName } from './suggestedRouteName'

const ORTISEI = { position: { latitude: 46.5752, longitude: 11.6721 }, placeName: 'Ortisei' }
const ON_THE_MAP = { position: { latitude: 46.58, longitude: 11.7 }, placeName: null }
const PUEZ = { position: { latitude: 46.5894, longitude: 11.8203 }, placeName: 'Rifugio Puez' }

describe('suggestedRouteName', () => {
  it('joins the labels of the first and last waypoint', () => {
    expect(suggestedRouteName([ORTISEI, ON_THE_MAP, PUEZ])).toBe('Ortisei – Rifugio Puez')
  })

  it('is shortened to the longest name a saved route can have', () => {
    const longNamed = { ...ORTISEI, placeName: 'O'.repeat(100) }

    expect(suggestedRouteName([longNamed, PUEZ])).toBe('O'.repeat(80))
  })
})

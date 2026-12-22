import { describe, expect, it } from 'vitest'
import { routeDraftReducer } from './routeDraftReducer'

const TODAY = '2026-12-22'
const FIRST_POINT = { latitude: 46.5, longitude: 11.3 }
const SECOND_POINT = { latitude: 46.51, longitude: 11.31 }

describe('routeDraftReducer', () => {
  it('addPoint appends', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT] }

    const next = routeDraftReducer(draft, { type: 'addPoint', point: SECOND_POINT })

    expect(next.points).toEqual([FIRST_POINT, SECOND_POINT])
  })

  it('undoLastPoint removes the last', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT, SECOND_POINT] }

    const next = routeDraftReducer(draft, { type: 'undoLastPoint' })

    expect(next.points).toEqual([FIRST_POINT])
  })

  it('movePoint replaces a point', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT, SECOND_POINT] }
    const moved = { latitude: 46.52, longitude: 11.32 }

    const next = routeDraftReducer(draft, { type: 'movePoint', index: 0, point: moved })

    expect(next.points).toEqual([moved, SECOND_POINT])
  })

  it('removePoint removes by index', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT, SECOND_POINT] }

    const next = routeDraftReducer(draft, { type: 'removePoint', index: 0 })

    expect(next).toEqual({ outingDate: TODAY, points: [SECOND_POINT] })
  })

  it('clear empties the route', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT, SECOND_POINT] }

    const next = routeDraftReducer(draft, { type: 'clear' })

    expect(next).toEqual({ outingDate: TODAY, points: [] })
  })

  it('setDate changes the outing date', () => {
    const draft = { outingDate: TODAY, points: [FIRST_POINT] }

    const next = routeDraftReducer(draft, { type: 'setDate', outingDate: '2026-12-23' })

    expect(next).toEqual({ outingDate: '2026-12-23', points: [FIRST_POINT] })
  })
})

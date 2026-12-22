import { describe, expect, it } from 'vitest'
import type { SegmentAssessment } from './api/types'
import { flaggedSegments } from './flaggedSegments'

const SEGMENT_LENGTH_METERS = 50

describe('flaggedSegments', () => {
  it('keeps only critical and toEvaluate segments in order', () => {
    const segments = [
      segment(0, { level: 'critical' }),
      segment(1, { level: 'noMatch' }),
      segment(2, { level: 'toEvaluate', isDiffuseHighDanger: true }),
      segment(3, { level: 'dataUnavailable' }),
    ]

    const groups = flaggedSegments(segments)

    expect(groups.map((group) => group.segments.map((flagged) => flagged.index))).toEqual([[0], [2]])
  })

  it('merges adjacent segments with same level and explanation', () => {
    const segments = [
      segment(0, { level: 'critical', terrain: { elevationMeters: 2400, slopeDegrees: 35, aspect: 'NE' } }),
      segment(1, { level: 'critical', terrain: { elevationMeters: 2420, slopeDegrees: 38, aspect: 'N' } }),
      segment(2, { level: 'critical', dangerLevel: { value: 4, label: 'forte' } }),
    ]

    const groups = flaggedSegments(segments)

    expect(groups.map((group) => group.segments.map((flagged) => flagged.index))).toEqual([[0, 1], [2]])
  })

  it('does not merge segments separated by an unflagged one', () => {
    const segments = [
      segment(0, { level: 'critical' }),
      segment(1, { level: 'noMatch' }),
      segment(2, { level: 'critical' }),
    ]

    const groups = flaggedSegments(segments)

    expect(groups.map((group) => group.segments.map((flagged) => flagged.index))).toEqual([[0], [2]])
  })

  it('reports start and end distance of merged groups', () => {
    const segments = [segment(4, { level: 'critical' }), segment(5, { level: 'critical' })]

    const [group] = flaggedSegments(segments)

    expect(group).toMatchObject({ startMeters: 200, endMeters: 300 })
  })
})

function segment(index: number, overrides: Partial<SegmentAssessment>): SegmentAssessment {
  return {
    index,
    start: { latitude: 46.5, longitude: 11.3 },
    end: { latitude: 46.5004, longitude: 11.3 },
    distanceFromStartMeters: index * SEGMENT_LENGTH_METERS,
    lengthMeters: SEGMENT_LENGTH_METERS,
    level: 'noMatch',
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
    ...overrides,
  }
}

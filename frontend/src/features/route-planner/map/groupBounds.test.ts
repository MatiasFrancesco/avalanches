import { describe, expect, it } from 'vitest'
import type { SegmentAssessment } from '../api/types'
import type { FlaggedGroup } from '../flaggedSegments'
import { groupBounds } from './groupBounds'

describe('groupBounds', () => {
  it('returns the bounds of the segments of a group', () => {
    const group: FlaggedGroup = {
      segments: [
        segmentBetween({ latitude: 46.5, longitude: 11.32 }, { latitude: 46.51, longitude: 11.3 }),
        segmentBetween({ latitude: 46.51, longitude: 11.3 }, { latitude: 46.49, longitude: 11.31 }),
      ],
      startMeters: 0,
      endMeters: 100,
    }

    expect(groupBounds(group)).toEqual([
      [46.49, 11.3],
      [46.51, 11.32],
    ])
  })
})

function segmentBetween(start: SegmentAssessment['start'], end: SegmentAssessment['end']): SegmentAssessment {
  return {
    index: 0,
    start,
    end,
    distanceFromStartMeters: 0,
    lengthMeters: 50,
    level: 'critical',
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

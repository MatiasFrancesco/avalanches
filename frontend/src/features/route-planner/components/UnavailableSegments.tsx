import type { SegmentAssessment } from '../api/types'
import { formatUnavailability } from '../formatting/unavailability'
import { TitledList } from './TitledList'

type UnavailableSegmentsProps = {
  segments: readonly SegmentAssessment[]
}

export function UnavailableSegments({ segments }: UnavailableSegmentsProps) {
  const reasons = new Set(segments.map((segment) => segment.unavailabilityReason).filter((reason) => reason !== null))

  return <TitledList title="Dati non disponibili" items={[...reasons].map(formatUnavailability)} />
}

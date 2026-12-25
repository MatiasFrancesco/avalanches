import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { SegmentAssessment, UnavailabilityReason } from '../api/types'
import { UnavailableSegments } from './UnavailableSegments'

describe('UnavailableSegments', () => {
  it('lists each reason once', () => {
    const segments = [segment('regionNotCovered'), segment('regionNotCovered'), segment(null), segment('terrainMissing')]

    render(<UnavailableSegments segments={segments} />)

    const reasons = within(screen.getByRole('list', { name: 'Dati non disponibili' })).getAllByRole('listitem')
    expect(reasons.map((reason) => reason.textContent)).toEqual([
      'Zona non coperta dalla fonte dei bollettini.',
      'Dati del terreno non disponibili.',
    ])
  })

  it('titles the list with a visible heading', () => {
    render(<UnavailableSegments segments={[segment('noValidBulletin')]} />)

    expect(screen.getByRole('heading', { level: 4, name: 'Dati non disponibili' })).toBeInTheDocument()
  })

  it('shows nothing when every segment has data', () => {
    const { container } = render(<UnavailableSegments segments={[segment(null)]} />)

    expect(container).toBeEmptyDOMElement()
  })
})

function segment(unavailabilityReason: UnavailabilityReason | null): SegmentAssessment {
  return {
    index: 0,
    start: { latitude: 46.5, longitude: 11.3 },
    end: { latitude: 46.5004, longitude: 11.3 },
    distanceFromStartMeters: 0,
    lengthMeters: 50,
    level: unavailabilityReason === null ? 'noMatch' : 'dataUnavailable',
    regionId: null,
    regionName: null,
    terrain: null,
    dangerLevel: null,
    dangerLevelPeriod: null,
    matchedProblems: [],
    dangerVariesDuringDay: false,
    usesTreelineEstimate: false,
    isDiffuseHighDanger: false,
    unavailabilityReason,
  }
}

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { SegmentAssessment } from '../api/types'
import { FlaggedSegments } from './FlaggedSegments'

const SEGMENT_LENGTH_METERS = 50

describe('FlaggedSegments', () => {
  it('lists flagged groups with level, distance and region', () => {
    const segments = [
      segment(0, { level: 'critical' }),
      segment(1, { level: 'critical' }),
      segment(2, { level: 'noMatch' }),
      segment(3, { level: 'toEvaluate', isDiffuseHighDanger: true, regionName: 'Gruppo di Tessa' }),
    ]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    const items = within(screen.getByRole('list', { name: 'Tratti segnalati' })).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0] as HTMLElement).getByText('Critico · dal km 0,0 al km 0,1 · Tessa')).toBeInTheDocument()
    expect(
      within(items[1] as HTMLElement).getByText('Da valutare · dal km 0,2 al km 0,2 · Gruppo di Tessa'),
    ).toBeInTheDocument()
  })

  it('shows terrain, danger at elevation and each matched problem', () => {
    const windSlab = {
      type: 'windSlab' as const,
      aspects: ['N' as const, 'NE' as const, 'E' as const],
      elevation: { lower: 2200, upper: null },
      period: 'allDay' as const,
    }
    const segments = [segment(0, { level: 'critical', matchedProblems: [windSlab] })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('quota 2400 m, pendenza 35°, esposizione NE')).toBeInTheDocument()
    expect(screen.getByText('Grado a questa quota: 3 – marcato')).toBeInTheDocument()
    expect(screen.getByText('Neve ventata: esposizioni N, NE, E, sopra i 2200 m')).toBeInTheDocument()
  })

  it('rounds elevation and slope of the terrain', () => {
    const terrain = { elevationMeters: 2450.4734520327124, slopeDegrees: 32.77265613885812, aspect: 'NE' as const }
    const segments = [segment(0, { level: 'critical', terrain })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('quota 2450 m, pendenza 33°, esposizione NE')).toBeInTheDocument()
  })

  it('shows the day period of the danger level when it is not all day', () => {
    const segments = [segment(0, { level: 'critical', dangerLevelPeriod: 'later' })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('Grado a questa quota: 3 – marcato (nel pomeriggio)')).toBeInTheDocument()
  })

  it('adds the treeline note when the treeline is estimated', () => {
    const segments = [segment(0, { level: 'critical', usesTreelineEstimate: true })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('Il limite del bosco è stimato tra 1800 e 2200 m.')).toBeInTheDocument()
  })

  it('adds the diffuse-danger note when the danger is diffuse', () => {
    const segments = [
      segment(0, { level: 'toEvaluate', isDiffuseHighDanger: true, dangerLevel: { value: 4, label: 'forte' } }),
    ]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(
      screen.getByText('Con grado 4 il pericolo è diffuso anche dove il bollettino non indica problemi specifici.'),
    ).toBeInTheDocument()
  })

  it('adds the gentle-slope note to a to-evaluate segment below 30 degrees', () => {
    const gentleTerrain = { elevationMeters: 2400, slopeDegrees: 22, aspect: 'NE' as const }
    const segments = [segment(0, { level: 'toEvaluate', terrain: gentleTerrain })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('Il terreno è poco ripido (meno di 30°).')).toBeInTheDocument()
  })

  it('prefixes each problem with its day period when the danger varies during the day', () => {
    const wetSnow = {
      type: 'wetSnow' as const,
      aspects: ['S' as const],
      elevation: { lower: null, upper: null },
      period: 'later' as const,
    }
    const segments = [segment(0, { level: 'critical', dangerVariesDuringDay: true, matchedProblems: [wetSnow] })]

    render(<FlaggedSegments segments={segments} onShowOnMap={() => {}} />)

    expect(screen.getByText('nel pomeriggio: Neve bagnata: esposizioni S, a tutte le quote')).toBeInTheDocument()
  })

  it('"Mostra sulla mappa" calls onShowOnMap with the group', async () => {
    const onShowOnMap = vi.fn()
    const flagged = segment(1, { level: 'critical' })
    render(<FlaggedSegments segments={[segment(0, {}), flagged]} onShowOnMap={onShowOnMap} />)

    await userEvent.click(screen.getByRole('button', { name: 'Mostra sulla mappa' }))

    expect(onShowOnMap).toHaveBeenCalledWith({ segments: [flagged], startMeters: 50, endMeters: 100 })
  })

  it('shows the no-flagged-segments message', () => {
    render(<FlaggedSegments segments={[segment(0, {}), segment(1, {})]} onShowOnMap={() => {}} />)

    expect(
      screen.getByText(
        'Nessun tratto del percorso rientra nei problemi valanghivi del bollettino. Questo non significa assenza di pericolo.',
      ),
    ).toBeInTheDocument()
  })

  it('shows the out-of-coverage message when every segment is regionNotCovered', () => {
    const outside = { level: 'dataUnavailable' as const, unavailabilityReason: 'regionNotCovered' as const }

    render(<FlaggedSegments segments={[segment(0, outside), segment(1, outside)]} onShowOnMap={() => {}} />)

    expect(
      screen.getByText('Il percorso è fuori dalla zona coperta (Tirolo, Alto Adige, Trentino).'),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Nessun tratto del percorso/)).not.toBeInTheDocument()
  })

  it('does not claim that no segment is flagged when no segment has data', () => {
    const withoutBulletin = { level: 'dataUnavailable' as const, unavailabilityReason: 'noValidBulletin' as const }

    render(<FlaggedSegments segments={[segment(0, withoutBulletin), segment(1, withoutBulletin)]} onShowOnMap={() => {}} />)

    expect(screen.queryByText(/Nessun tratto del percorso/)).not.toBeInTheDocument()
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

import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { RouteSummary } from './RouteSummary'

const SUMMARY = {
  lengthMeters: 5230,
  ascentMeters: 912,
  maxElevationMeters: 2614,
  highestDangerLevel: { value: 3, label: 'marcato' },
  countsByLevel: { critical: 2, toEvaluate: 3, noMatch: 95, dataUnavailable: 4 },
}

describe('RouteSummary', () => {
  it('shows length, ascent, max elevation and highest danger', () => {
    render(<RouteSummary summary={SUMMARY} />)

    expect(
      screen.getByText('5,2 km · dislivello +912 m · quota massima 2614 m · grado più alto 3 – marcato'),
    ).toBeInTheDocument()
  })

  it('rounds ascent and max elevation to whole meters', () => {
    render(<RouteSummary summary={{ ...SUMMARY, ascentMeters: 163.7618501758223, maxElevationMeters: 425.1488339622423 }} />)

    expect(screen.getByText(/^5,2 km · dislivello \+164 m · quota massima 425 m/)).toBeInTheDocument()
  })

  it('leaves out ascent, max elevation and highest danger when no segment has data', () => {
    render(<RouteSummary summary={{ ...SUMMARY, ascentMeters: 0, maxElevationMeters: null, highestDangerLevel: null }} />)

    expect(screen.getByText('5,2 km')).toBeInTheDocument()
  })

  it('shows counts per level', () => {
    render(<RouteSummary summary={SUMMARY} />)

    const items = within(screen.getByRole('list', { name: 'Tratti per livello' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Critico: 2',
      'Da valutare: 3',
      'Nessuna corrispondenza: 95',
      'Dati non disponibili: 4',
    ])
  })
})

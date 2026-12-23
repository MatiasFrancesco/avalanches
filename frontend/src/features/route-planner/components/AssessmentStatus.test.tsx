import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AssessmentStatus } from './AssessmentStatus'

describe('AssessmentStatus', () => {
  it('asks for two points when the route has fewer', () => {
    render(<AssessmentStatus state={{ kind: 'tooFewPoints' }} />)

    const message = screen.getByText('Aggiungi almeno due punti per valutare il percorso.')
    expect(message).toHaveAttribute('aria-live', 'polite')
  })

  it('announces the assessment in progress', () => {
    render(<AssessmentStatus state={{ kind: 'assessing' }} />)

    expect(screen.getByText('Valutazione del percorso in corso…')).toHaveAttribute('aria-live', 'polite')
  })

  it('asks to shorten a route longer than 30 km', () => {
    render(<AssessmentStatus state={{ kind: 'rejected', errorCode: 'route-too-long' }} />)

    expect(screen.getByText('Il percorso supera i 30 km. Accorcialo per valutarlo.')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })

  it('announces the ready assessment with critical and to-evaluate counts', () => {
    const assessment = {
      outingDate: '2026-12-22',
      bulletin: null,
      segments: [],
      summary: {
        lengthMeters: 5200,
        ascentMeters: 900,
        maxElevationMeters: 2600,
        highestDangerLevel: { value: 3, label: 'marcato' },
        countsByLevel: { critical: 2, toEvaluate: 3, noMatch: 95, dataUnavailable: 4 },
      },
      equipment: { mandatory: [], suggestions: [], advice: [], ignoresUnavailableSegments: false },
      attributions: [],
    }

    render(<AssessmentStatus state={{ kind: 'assessed', assessment }} />)

    expect(screen.getByText('Valutazione pronta: 2 tratti critici, 3 da valutare.')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })

  it('asks to retry later when the request is rejected for another reason', () => {
    render(<AssessmentStatus state={{ kind: 'rejected', errorCode: 'outing-date-not-allowed' }} />)

    expect(screen.getByText('Non è stato possibile valutare il percorso. Riprova più tardi.')).toBeInTheDocument()
  })

  it('asks to retry later when the assessment fails', () => {
    render(<AssessmentStatus state={{ kind: 'failed' }} />)

    expect(screen.getByText('Non è stato possibile valutare il percorso. Riprova più tardi.')).toHaveAttribute(
      'aria-live',
      'polite',
    )
  })
})

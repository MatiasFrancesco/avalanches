import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { BulletinInfo } from './BulletinInfo'

const BULLETIN = {
  sourceName: 'Euregio Tirolo – Alto Adige – Trentino',
  sourceUrl: 'https://avalanche.report/bulletin/2026-12-22',
  license: 'CC BY 4.0',
  publishedAt: '2026-12-21T16:00:00+00:00',
  validFrom: '2026-12-21T16:00:00+00:00',
  validUntil: '2026-12-22T16:00:00+00:00',
  isExpired: false,
}

describe('BulletinInfo', () => {
  it('shows source link, license, publication and validity', () => {
    render(<BulletinInfo bulletin={BULLETIN} />)

    const region = screen.getByRole('region', { name: 'Bollettino' })
    expect(within(region).getByRole('link', { name: 'bollettino originale' })).toHaveAttribute(
      'href',
      BULLETIN.sourceUrl,
    )
    expect(region).toHaveTextContent('Fonte: Euregio Tirolo – Alto Adige – Trentino (bollettino originale) · Licenza CC BY 4.0')
    expect(region).toHaveTextContent(
      'Pubblicato il 21 dicembre alle ore 17:00 · Valido dal 21 dicembre alle ore 17:00 al 22 dicembre alle ore 17:00',
    )
  })

  it('shows "Bollettino scaduto" only when expired', () => {
    const { rerender } = render(<BulletinInfo bulletin={BULLETIN} />)
    expect(screen.queryByText('Bollettino scaduto')).not.toBeInTheDocument()

    rerender(<BulletinInfo bulletin={{ ...BULLETIN, isExpired: true }} />)

    expect(screen.getByText('Bollettino scaduto')).toBeInTheDocument()
  })

  it('states that the assessment is not an official publication', () => {
    render(<BulletinInfo bulletin={BULLETIN} />)

    expect(
      screen.getByText(
        'Valutazione automatica di Valanghe basata sul bollettino ufficiale. Non è una pubblicazione del servizio valanghe.',
      ),
    ).toBeInTheDocument()
  })
})

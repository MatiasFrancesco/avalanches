import { describe, expect, it, vi } from 'vitest'
import { fetchOutingDates, OutingDatesUnavailableError } from './fetchOutingDates'

const OUTING_DATES = {
  proposedDate: '2026-12-23',
  dates: [
    {
      date: '2026-12-22',
      bulletin: {
        sourceName: 'Euregio Tirolo – Alto Adige – Trentino',
        sourceUrl: 'https://avalanche.report/bulletin/2026-12-22',
        license: 'CC BY 4.0',
        publishedAt: '2026-12-21T16:00:00+00:00',
        validFrom: '2026-12-21T16:00:00+00:00',
        validUntil: '2026-12-22T16:00:00+00:00',
        isExpired: false,
      },
    },
    { date: '2026-12-23', bulletin: null },
  ],
}

describe('fetchOutingDates', () => {
  it('returns dates and proposed date on 200', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(OUTING_DATES, 200))
    vi.stubGlobal('fetch', fetchMock)

    await expect(fetchOutingDates()).resolves.toEqual(OUTING_DATES)
    expect(fetchMock).toHaveBeenCalledWith('/api/outing-dates')
  })

  it('throws a typed error on network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchOutingDates()).rejects.toBeInstanceOf(OutingDatesUnavailableError)
  })

  it('throws a typed error on invalid body', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ proposedDate: 42 }, 200)))

    await expect(fetchOutingDates()).rejects.toBeInstanceOf(OutingDatesUnavailableError)
  })
})

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

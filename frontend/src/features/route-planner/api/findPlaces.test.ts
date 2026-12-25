import { describe, expect, it, vi } from 'vitest'
import { findPlaces } from './findPlaces'

const ORTISEI = {
  name: 'Ortisei',
  detail: 'Bolzano, Italia',
  position: { latitude: 46.5744, longitude: 11.6721 },
}

describe('findPlaces', () => {
  it('asks for the text and returns the places found', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ places: [ORTISEI] }, 200))
    vi.stubGlobal('fetch', fetchMock)
    const { signal } = new AbortController()

    await expect(findPlaces('Rifugio Puez & co', signal)).resolves.toEqual({ kind: 'found', places: [ORTISEI] })
    expect(fetchMock).toHaveBeenCalledWith('/api/places?text=Rifugio+Puez+%26+co', { signal })
  })

  it('returns an empty list when nothing is found', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse({ places: [] }, 200)))

    await expect(findPlaces('Xyzzy', new AbortController().signal)).resolves.toEqual({ kind: 'found', places: [] })
  })

  it('reports the search as unavailable on a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(findPlaces('Ortisei', new AbortController().signal)).resolves.toEqual({ kind: 'unavailable' })
  })

  it('reports the search as unavailable on a 503', async () => {
    const problem = { status: 503, errorCode: 'place-search-unavailable' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(problem, 503)))

    await expect(findPlaces('Ortisei', new AbortController().signal)).resolves.toEqual({ kind: 'unavailable' })
  })
})

function jsonResponse(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

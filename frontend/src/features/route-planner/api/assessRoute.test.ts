import { describe, expect, it, vi } from 'vitest'
import { assessRoute } from './assessRoute'

const REQUEST = {
  outingDate: '2026-12-22',
  points: [
    { latitude: 46.5, longitude: 11.3 },
    { latitude: 46.5007, longitude: 11.3 },
  ],
}

const ASSESSMENT = {
  outingDate: '2026-12-22',
  bulletin: null,
  segments: [],
  summary: {
    lengthMeters: 80,
    ascentMeters: 0,
    maxElevationMeters: null,
    highestDangerLevel: null,
    countsByLevel: { critical: 0, toEvaluate: 0, noMatch: 0, dataUnavailable: 2 },
  },
  attributions: ['Dati del terreno: © Mapterhorn e fonti indicate'],
}

describe('assessRoute', () => {
  it('posts date and points and returns the assessment', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(ASSESSMENT, 200))
    vi.stubGlobal('fetch', fetchMock)

    await expect(assessRoute(REQUEST)).resolves.toEqual({ kind: 'assessed', assessment: ASSESSMENT })
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/route-assessments',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(REQUEST),
      }),
    )
  })

  it('returns the errorCode of a 400 problem', async () => {
    const problem = { type: 'https://valanghe.local/problems/route-too-long', status: 400, errorCode: 'route-too-long' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(problem, 400, 'application/problem+json')))

    await expect(assessRoute(REQUEST)).resolves.toEqual({ kind: 'rejected', errorCode: 'route-too-long' })
  })

  it('returns a generic failure on network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(assessRoute(REQUEST)).resolves.toEqual({ kind: 'failed' })
  })

  it('forwards an AbortSignal', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(ASSESSMENT, 200))
    vi.stubGlobal('fetch', fetchMock)
    const controller = new AbortController()

    await assessRoute(REQUEST, controller.signal)

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/route-assessments',
      expect.objectContaining({ signal: controller.signal }),
    )
  })

  it('returns a generic failure on 5xx', async () => {
    const problem = { type: 'about:blank', status: 500, title: 'Internal Server Error' }
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(jsonResponse(problem, 500, 'application/problem+json')))

    await expect(assessRoute(REQUEST)).resolves.toEqual({ kind: 'failed' })
  })
})

function jsonResponse(body: unknown, status: number, contentType = 'application/json'): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': contentType } })
}

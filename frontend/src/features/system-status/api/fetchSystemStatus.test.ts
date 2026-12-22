import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchSystemStatus, STATUS_REQUEST_TIMEOUT_MS } from './fetchSystemStatus'

const CHECKED_AT = '2026-01-15T08:30:00+00:00'

describe('fetchSystemStatus', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('restituisce operational quando il report è healthy', async () => {
    stubHealthResponse(databaseReport('healthy'), 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'operational' })
  })

  it('restituisce impaired con i componenti coinvolti quando il report è unhealthy (503)', async () => {
    stubHealthResponse(databaseReport('unhealthy'), 503)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'impaired', affectedComponents: ['database'] })
  })

  it('restituisce impaired con i componenti coinvolti quando il report è degraded (200)', async () => {
    stubHealthResponse(databaseReport('degraded'), 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'impaired', affectedComponents: ['database'] })
  })

  it('restituisce unavailable quando la rete non risponde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando la risposta non arriva entro 5 secondi', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('fetch', vi.fn(waitUntilAborted))

    const status = fetchSystemStatus()
    await vi.advanceTimersByTimeAsync(STATUS_REQUEST_TIMEOUT_MS)

    await expect(status).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando il codice HTTP non è 200 né 503', async () => {
    stubHealthResponse(databaseReport('healthy'), 500)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando il corpo non è un report valido', async () => {
    stubHealthResponse({ status: 'fine', components: 'none' }, 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando lo stato del report non è riconosciuto', async () => {
    stubHealthResponse({ status: 'fine', checkedAt: CHECKED_AT, components: [] }, 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando un componente ha uno stato non riconosciuto', async () => {
    stubHealthResponse(databaseReport('unhealthy', 'broken'), 503)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it('restituisce unavailable quando il report non ha la lista dei componenti', async () => {
    stubHealthResponse({ status: 'healthy', checkedAt: CHECKED_AT }, 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })

  it("restituisce unavailable quando il report non ha l'istante della verifica", async () => {
    stubHealthResponse({ status: 'healthy', components: [{ name: 'database', status: 'healthy' }] }, 200)

    await expect(fetchSystemStatus()).resolves.toEqual({ kind: 'unavailable' })
  })
})

function databaseReport(status: string, databaseStatus: string = status) {
  return { status, checkedAt: CHECKED_AT, components: [{ name: 'database', status: databaseStatus }] }
}

function stubHealthResponse(body: unknown, status: number): void {
  const response = new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
}

function waitUntilAborted(_input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return new Promise((_resolve, reject) => {
    init?.signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')))
  })
}

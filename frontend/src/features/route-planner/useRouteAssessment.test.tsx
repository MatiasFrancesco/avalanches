import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AssessRouteResult } from './api/assessRoute'
import { ASSESSMENT_DEBOUNCE_MS, type AssessRoute, useRouteAssessment } from './useRouteAssessment'

const TODAY = '2026-12-22'
const START = { latitude: 46.5, longitude: 11.3 }
const MIDDLE = { latitude: 46.505, longitude: 11.3 }
const END = { latitude: 46.51, longitude: 11.3 }
const TWO_POINT_ROUTE = { outingDate: TODAY, points: [START, END] }

describe('useRouteAssessment', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not request with fewer than two points', async () => {
    const assess = vi.fn()

    const { result } = renderHook(() => useRouteAssessment({ outingDate: TODAY, points: [START] }, assess))
    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(assess).not.toHaveBeenCalled()
    expect(result.current).toEqual({ kind: 'tooFewPoints' })
  })

  it('requests 500 ms after the last change', async () => {
    const assess = vi.fn().mockResolvedValue({ kind: 'failed' })
    const { rerender } = renderHook(({ draft }) => useRouteAssessment(draft, assess), {
      initialProps: { draft: { outingDate: TODAY, points: [START, MIDDLE] } },
    })
    await act(() => vi.advanceTimersByTimeAsync(499))

    rerender({ draft: { outingDate: TODAY, points: [START, MIDDLE, END] } })
    await act(() => vi.advanceTimersByTimeAsync(499))
    expect(assess).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(assess).toHaveBeenCalledOnce()
    expect(assess).toHaveBeenCalledWith({ outingDate: TODAY, points: [START, MIDDLE, END] }, expect.any(AbortSignal))
  })

  it('aborts the previous request when the route changes', async () => {
    const assess = vi.fn<AssessRoute>(() => new Promise(() => {}))
    const { rerender } = renderHook(({ draft }) => useRouteAssessment(draft, assess), {
      initialProps: { draft: { outingDate: TODAY, points: [START, MIDDLE] } },
    })
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))
    const firstSignal = assess.mock.calls[0]?.[1]

    rerender({ draft: { outingDate: TODAY, points: [START, MIDDLE, END] } })

    expect(firstSignal?.aborted).toBe(true)
  })

  it('exposes the assessment when it is ready', async () => {
    const summary = {
      lengthMeters: 80,
      ascentMeters: 0,
      maxElevationMeters: null,
      highestDangerLevel: null,
      countsByLevel: { critical: 0, toEvaluate: 0, noMatch: 0, dataUnavailable: 2 },
    }
    const equipment = { mandatory: [], suggestions: [], advice: [], ignoresUnavailableSegments: false }
    const assessment = { outingDate: TODAY, bulletin: null, segments: [], summary, equipment, attributions: [] }
    const assess = vi.fn<AssessRoute>().mockResolvedValue({ kind: 'assessed', assessment })

    const { result } = renderTwoPointRoute(assess)
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'assessed', assessment })
  })

  it('exposes the 400 errorCode', async () => {
    const assess = vi.fn<AssessRoute>().mockResolvedValue({ kind: 'rejected', errorCode: 'route-too-long' })

    const { result } = renderTwoPointRoute(assess)
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'rejected', errorCode: 'route-too-long' })
  })

  it('exposes the generic failure', async () => {
    const assess = vi.fn<AssessRoute>().mockResolvedValue({ kind: 'failed' })

    const { result } = renderTwoPointRoute(assess)
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'failed' })
  })

  it('is assessing from the change until the response', async () => {
    const assess = vi.fn<AssessRoute>(() => new Promise(() => {}))

    const { result } = renderTwoPointRoute(assess)
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'assessing' })
  })

  it('keeps the result when a new draft has the same date and coordinates', async () => {
    const assess = vi.fn<AssessRoute>().mockResolvedValue({ kind: 'failed' })
    const { result, rerender } = renderHook(({ draft }) => useRouteAssessment(draft, assess), {
      initialProps: { draft: TWO_POINT_ROUTE },
    })
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    rerender({ draft: structuredClone(TWO_POINT_ROUTE) })

    expect(result.current).toEqual({ kind: 'failed' })
  })

  it('ignores the result of a request aborted by a later change', async () => {
    let settleFirstRequest: (result: AssessRouteResult) => void = () => {}
    const assess = vi
      .fn<AssessRoute>()
      .mockImplementationOnce(() => new Promise((resolve) => (settleFirstRequest = resolve)))
      .mockImplementation(() => new Promise(() => {}))
    const { result, rerender } = renderHook(({ draft }) => useRouteAssessment(draft, assess), {
      initialProps: { draft: TWO_POINT_ROUTE },
    })
    await act(() => vi.advanceTimersByTimeAsync(ASSESSMENT_DEBOUNCE_MS))

    rerender({ draft: { outingDate: TODAY, points: [START, MIDDLE, END] } })
    await act(async () => {
      settleFirstRequest({ kind: 'failed' })
      await Promise.resolve()
    })

    expect(result.current).toEqual({ kind: 'assessing' })
  })
})

function renderTwoPointRoute(assess: AssessRoute) {
  return renderHook(() => useRouteAssessment(TWO_POINT_ROUTE, assess))
}

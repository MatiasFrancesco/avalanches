import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type FindPlaces, PLACE_SEARCH_DEBOUNCE_MS, usePlaceSearch } from './usePlaceSearch'

describe('usePlaceSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('searches 300 ms after the last keystroke', async () => {
    const findPlaces = vi.fn<FindPlaces>(() => new Promise(() => {}))
    const { rerender } = renderHook(({ text }) => usePlaceSearch(text, findPlaces), {
      initialProps: { text: 'Orti' },
    })
    await act(() => vi.advanceTimersByTimeAsync(299))

    rerender({ text: 'Ortisei' })
    await act(() => vi.advanceTimersByTimeAsync(299))
    expect(findPlaces).not.toHaveBeenCalled()

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(findPlaces).toHaveBeenCalledOnce()
    expect(findPlaces).toHaveBeenCalledWith('Ortisei', expect.any(AbortSignal))
  })

  it('aborts the previous request at the next keystroke', async () => {
    const findPlaces = vi.fn<FindPlaces>(() => new Promise(() => {}))
    const { rerender } = renderHook(({ text }) => usePlaceSearch(text, findPlaces), {
      initialProps: { text: 'Orti' },
    })
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))
    const firstSignal = findPlaces.mock.calls[0]?.[1]

    rerender({ text: 'Ortis' })

    expect(firstSignal?.aborted).toBe(true)
  })

  it('exposes the places found', async () => {
    const places = [{ name: 'Ortisei', detail: 'Bolzano, Italia', position: { latitude: 46.5744, longitude: 11.6721 } }]
    const findPlaces = vi.fn<FindPlaces>().mockResolvedValue({ kind: 'found', places })

    const { result } = renderHook(() => usePlaceSearch('Ortisei', findPlaces))
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'found', places })
  })

  it('exposes that the search is unavailable', async () => {
    const findPlaces = vi.fn<FindPlaces>().mockResolvedValue({ kind: 'unavailable' })

    const { result } = renderHook(() => usePlaceSearch('Ortisei', findPlaces))
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    expect(result.current).toEqual({ kind: 'unavailable' })
  })

  it('is searching from the keystroke until the response', () => {
    const findPlaces = vi.fn<FindPlaces>(() => new Promise(() => {}))

    const { result } = renderHook(() => usePlaceSearch('Ortisei', findPlaces))

    expect(result.current).toEqual({ kind: 'searching' })
  })

  it('is searching again when the text changes after a response', async () => {
    const findPlaces = vi.fn<FindPlaces>().mockResolvedValue({ kind: 'found', places: [] })
    const { result, rerender } = renderHook(({ text }) => usePlaceSearch(text, findPlaces), {
      initialProps: { text: 'Orti' },
    })
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    rerender({ text: 'Ortisei' })

    expect(result.current).toEqual({ kind: 'searching' })
  })

  it('ignores the response of an aborted request, even when the same text comes back', async () => {
    const findPlaces = vi.fn<FindPlaces>(
      (_text, signal) =>
        new Promise((resolve) => {
          signal.addEventListener('abort', () => {
            resolve({ kind: 'unavailable' })
          })
        }),
    )
    const { result, rerender } = renderHook(({ text }) => usePlaceSearch(text, findPlaces), {
      initialProps: { text: 'Orti' },
    })
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    rerender({ text: 'Ortis' })
    rerender({ text: 'Orti' })
    await act(() => vi.advanceTimersByTimeAsync(0))

    expect(result.current).toEqual({ kind: 'searching' })
  })

  it('is idle when the text is not the name of a place', () => {
    const { result } = renderHook(() => usePlaceSearch('46.61, 11.35', vi.fn<FindPlaces>()))

    expect(result.current).toEqual({ kind: 'idle' })
  })

  it('does not search with fewer than three characters', async () => {
    const findPlaces = vi.fn<FindPlaces>(() => new Promise(() => {}))

    renderHook(() => usePlaceSearch('Or', findPlaces))
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    expect(findPlaces).not.toHaveBeenCalled()
  })

  it('does not search for coordinates', async () => {
    const findPlaces = vi.fn<FindPlaces>(() => new Promise(() => {}))

    renderHook(() => usePlaceSearch('46.61, 11.35', findPlaces))
    await act(() => vi.advanceTimersByTimeAsync(PLACE_SEARCH_DEBOUNCE_MS))

    expect(findPlaces).not.toHaveBeenCalled()
  })
})

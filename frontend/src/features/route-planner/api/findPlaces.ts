import type { Place } from './types'

const PLACES_ENDPOINT = '/api/places'

export type FindPlacesResult = { kind: 'found'; places: Place[] } | { kind: 'unavailable' }

const UNAVAILABLE: FindPlacesResult = { kind: 'unavailable' }

export async function findPlaces(text: string, signal: AbortSignal): Promise<FindPlacesResult> {
  const query = new URLSearchParams({ text })
  try {
    const response = await fetch(`${PLACES_ENDPOINT}?${query.toString()}`, { signal })
    if (!response.ok) {
      return UNAVAILABLE
    }
    const { places } = (await response.json()) as { places: Place[] }
    return { kind: 'found', places }
  } catch {
    return UNAVAILABLE
  }
}

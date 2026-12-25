import { useEffect, useState } from 'react'
import type { FindPlacesResult } from '../api/findPlaces'
import { parseWaypointText } from './parseWaypointText'

export type FindPlaces = (text: string, signal: AbortSignal) => Promise<FindPlacesResult>

export type PlaceSearchState = { kind: 'idle' } | { kind: 'searching' } | FindPlacesResult

export const PLACE_SEARCH_DEBOUNCE_MS = 300
const IDLE: PlaceSearchState = { kind: 'idle' }
const SEARCHING: PlaceSearchState = { kind: 'searching' }

type SettledSearch = { placeText: string; result: FindPlacesResult }

export function usePlaceSearch(text: string, findPlaces: FindPlaces): PlaceSearchState {
  const [settled, setSettled] = useState<SettledSearch | null>(null)
  const waypointText = parseWaypointText(text)
  const placeText = waypointText.kind === 'placeText' ? waypointText.text : null

  useEffect(() => {
    if (placeText === null) {
      return
    }
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      void findPlaces(placeText, controller.signal).then((result) => {
        // Una richiesta annullata risponde "non disponibile": non deve valere se lo stesso testo viene riscritto.
        if (!controller.signal.aborted) {
          setSettled({ placeText, result })
        }
      })
    }, PLACE_SEARCH_DEBOUNCE_MS)
    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [placeText, findPlaces])

  if (placeText === null) {
    return IDLE
  }
  // Un risultato vale solo per il testo da cui è nato: dopo una battuta si torna "in corso".
  if (settled?.placeText !== placeText) {
    return SEARCHING
  }
  return settled.result
}

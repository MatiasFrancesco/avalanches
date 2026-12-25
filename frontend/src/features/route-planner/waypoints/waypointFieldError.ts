import type { WaypointText } from './parseWaypointText'
import type { PlaceSearchState } from './usePlaceSearch'

const OUT_OF_RANGE = 'Coordinate non valide: la latitudine va da -90 a 90, la longitudine da -180 a 180.'
const TOO_SHORT = 'Scrivi almeno 3 caratteri.'
const NOT_CHOSEN = "Scegli un luogo dall'elenco."
const NOT_FOUND = 'Nessun luogo trovato. Controlla il testo o usa le coordinate.'
const UNAVAILABLE = 'La ricerca dei luoghi non è disponibile. Usa le coordinate o la mappa.'

export function searchError(search: PlaceSearchState): string | null {
  if (search.kind === 'unavailable') {
    return UNAVAILABLE
  }
  return search.kind === 'found' && search.places.length === 0 ? NOT_FOUND : null
}

// Errori che si mostrano solo a chi conferma il testo con "Invio": mentre si scrive sarebbero prematuri.
export function confirmationError(confirmed: WaypointText, search: PlaceSearchState): string | null {
  switch (confirmed.kind) {
    case 'outOfRange':
      return OUT_OF_RANGE
    case 'tooShort':
      return TOO_SHORT
    default:
      return search.kind === 'found' ? NOT_CHOSEN : null
  }
}

import type { UnavailabilityReason } from '../api/types'

const UNAVAILABILITY_TEXTS: Record<UnavailabilityReason, string> = {
  noValidBulletin: 'Bollettino non disponibile per questa data.',
  regionNotCovered: 'Zona non coperta dalla fonte dei bollettini.',
  noRating: 'Il bollettino non dà un grado di pericolo per questa zona.',
  terrainMissing: 'Dati del terreno non disponibili.',
}

export function formatUnavailability(reason: UnavailabilityReason): string {
  return UNAVAILABILITY_TEXTS[reason]
}

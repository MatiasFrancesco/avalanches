import type { ElevationBand, ElevationBound } from '../api/types'

const TREELINE = 'treeline'
const TREELINE_PHRASE = 'il limite del bosco'
const ALL_ELEVATIONS = 'a tutte le quote'

export function formatElevationBand(band: ElevationBand): string {
  if (band.lower === null && band.upper === null) {
    return ALL_ELEVATIONS
  }
  if (band.lower === null) {
    return `sotto ${boundPhrase(band.upper)}`
  }
  if (band.upper === null) {
    return `sopra ${boundPhrase(band.lower)}`
  }
  if (typeof band.lower === 'number' && typeof band.upper === 'number') {
    return `tra ${String(band.lower)} e ${String(band.upper)} m`
  }
  return `tra ${boundPhrase(band.lower)} e ${boundPhrase(band.upper)}`
}

function boundPhrase(bound: ElevationBound): string {
  return bound === TREELINE ? TREELINE_PHRASE : `i ${String(bound)} m`
}

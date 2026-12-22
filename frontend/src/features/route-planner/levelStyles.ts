import type { AttentionLevel } from './api/types'

// Ogni livello si distingue anche per spessore e tratteggio, non solo per colore (FR-021).
// I colori hanno contrasto ≥ 3:1 con lo sfondo chiaro della mappa topografica.
export type LevelStyle = {
  lineStyle: 'thick-solid' | 'medium-long-dash' | 'thin-solid' | 'thin-dotted'
  color: string
  weight: number
  dashArray?: string
}

export const ATTENTION_LEVELS: readonly AttentionLevel[] = ['critical', 'toEvaluate', 'noMatch', 'dataUnavailable']

export const LEVEL_STYLES: Record<AttentionLevel, LevelStyle> = {
  critical: { lineStyle: 'thick-solid', color: '#9b1c1c', weight: 7 },
  toEvaluate: { lineStyle: 'medium-long-dash', color: '#c2410c', weight: 5, dashArray: '14 8' },
  noMatch: { lineStyle: 'thin-solid', color: '#1d4ed8', weight: 3 },
  dataUnavailable: { lineStyle: 'thin-dotted', color: '#4b5563', weight: 3, dashArray: '2 6' },
}

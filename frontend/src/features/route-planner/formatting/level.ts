import type { AttentionLevel } from '../api/types'

const LEVEL_LABELS: Record<AttentionLevel, string> = {
  critical: 'Critico',
  toEvaluate: 'Da valutare',
  noMatch: 'Nessuna corrispondenza',
  dataUnavailable: 'Dati non disponibili',
}

export function formatLevel(level: AttentionLevel): string {
  return LEVEL_LABELS[level]
}

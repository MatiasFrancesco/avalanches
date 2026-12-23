import type { Aspect } from '../api/types'

const ITALIAN_ASPECT_LABELS: Record<Aspect, string> = {
  N: 'N',
  NE: 'NE',
  E: 'E',
  SE: 'SE',
  S: 'S',
  SW: 'SO',
  W: 'O',
  NW: 'NO',
}

export function formatAspect(aspect: Aspect): string {
  return ITALIAN_ASPECT_LABELS[aspect]
}

export function formatAspects(aspects: readonly Aspect[]): string {
  return aspects.map(formatAspect).join(', ')
}

import type { AvalancheProblemType } from '../api/types'

const PROBLEM_TYPE_NAMES: Record<AvalancheProblemType, string> = {
  newSnow: 'Neve fresca',
  windSlab: 'Neve ventata',
  persistentWeakLayers: 'Strati deboli persistenti',
  wetSnow: 'Neve bagnata',
  glidingSnow: 'Valanghe di slittamento',
}

export function formatProblemType(type: AvalancheProblemType): string {
  return PROBLEM_TYPE_NAMES[type]
}

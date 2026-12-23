import type { DangerLevel } from '../api/types'

export function formatDangerLevel(dangerLevel: DangerLevel): string {
  return `${dangerLevel.value} – ${dangerLevel.label}`
}

import type { DayPeriod } from '../api/types'

export type PartOfDay = Exclude<DayPeriod, 'allDay'>

const PART_OF_DAY_PHRASES: Record<PartOfDay, string> = {
  earlier: 'in mattinata',
  later: 'nel pomeriggio',
}

export function formatDayPeriod(period: PartOfDay): string {
  return PART_OF_DAY_PHRASES[period]
}

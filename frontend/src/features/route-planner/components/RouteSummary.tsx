import type { RouteSummary as Summary } from '../api/types'
import { formatDangerLevel } from '../formatting/dangerLevel'
import { formatKilometers } from '../formatting/distance'
import { formatLevel } from '../formatting/level'
import { formatWholeNumber } from '../formatting/wholeNumber'
import { ATTENTION_LEVELS } from '../levelStyles'

type RouteSummaryProps = {
  summary: Summary
}

const PART_SEPARATOR = ' · '

export function RouteSummary({ summary }: RouteSummaryProps) {
  return (
    <>
      <p>{summaryParts(summary).join(PART_SEPARATOR)}</p>
      <ul aria-label="Tratti per livello">
        {ATTENTION_LEVELS.map((level) => (
          <li key={level}>{`${formatLevel(level)}: ${String(summary.countsByLevel[level])}`}</li>
        ))}
      </ul>
    </>
  )
}

function summaryParts(summary: Summary): string[] {
  const parts = [`${formatKilometers(summary.lengthMeters)} km`, `dislivello +${formatWholeNumber(summary.ascentMeters)} m`]
  if (summary.maxElevationMeters !== null) {
    parts.push(`quota massima ${formatWholeNumber(summary.maxElevationMeters)} m`)
  }
  if (summary.highestDangerLevel !== null) {
    parts.push(`grado più alto ${formatDangerLevel(summary.highestDangerLevel)}`)
  }
  return parts
}

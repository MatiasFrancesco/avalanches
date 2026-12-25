import { Button } from '@heroui/react/button'
import type { AvalancheProblem, DangerLevel, DayPeriod, SegmentAssessment, Terrain } from '../api/types'
import { type FlaggedGroup, flaggedSegments } from '../flaggedSegments'
import { formatAspect, formatAspects } from '../formatting/aspects'
import { formatWholeNumber } from '../formatting/wholeNumber'
import { formatDangerLevel } from '../formatting/dangerLevel'
import { formatDayPeriod } from '../formatting/dayPeriod'
import { formatKilometers } from '../formatting/distance'
import { formatElevationBand } from '../formatting/elevationBand'
import { formatLevel } from '../formatting/level'
import { formatProblemType } from '../formatting/problemType'

type FlaggedSegmentsProps = {
  segments: readonly SegmentAssessment[]
  onShowOnMap: (group: FlaggedGroup) => void
}

const ALL_DAY = 'allDay' satisfies DayPeriod
const STEEP_SLOPE_DEGREES = 30
const NO_FLAGGED_SEGMENTS_MESSAGE =
  'Nessun tratto del percorso rientra nei problemi valanghivi del bollettino. Questo non significa assenza di pericolo.'
const OUT_OF_COVERAGE_MESSAGE = 'Il percorso è fuori dalla zona coperta (Tirolo, Alto Adige, Trentino).'
const TREELINE_ESTIMATE_NOTE = 'Il limite del bosco è stimato tra 1800 e 2200 m.'
const GENTLE_SLOPE_NOTE = 'Il terreno è poco ripido (meno di 30°).'

export function FlaggedSegments({ segments, onShowOnMap }: FlaggedSegmentsProps) {
  const groups = flaggedSegments(segments)
  if (segments.every(isOutOfCoverage)) {
    return <p>{OUT_OF_COVERAGE_MESSAGE}</p>
  }
  // Senza dati non si può dire che il percorso non incrocia problemi: il motivo è tra i "Dati non disponibili".
  if (segments.every(isWithoutData)) {
    return null
  }
  if (groups.length === 0) {
    return <p>{NO_FLAGGED_SEGMENTS_MESSAGE}</p>
  }
  return (
    <ul aria-label="Tratti segnalati" className="flex flex-col gap-3">
      {groups.map((group) => (
        <li key={group.startMeters} className="flex flex-col items-start gap-1 border-l-4 border-border pl-3">
          <FlaggedGroupItem group={group} />
          <Button
            size="sm"
            variant="outline"
            onPress={() => {
              onShowOnMap(group)
            }}
          >
            Mostra sulla mappa
          </Button>
        </li>
      ))}
    </ul>
  )
}

function FlaggedGroupItem({ group }: { group: FlaggedGroup }) {
  // Tutti i tratti di un gruppo condividono la stessa spiegazione: basta il primo.
  const [first] = group.segments
  if (first === undefined) {
    return null
  }
  return (
    <>
      <p className="font-medium">{groupHeading(group, first)}</p>
      {first.terrain !== null && <p>{terrainText(first.terrain)}</p>}
      {first.dangerLevel !== null && <p>{dangerText(first.dangerLevel, first.dangerLevelPeriod)}</p>}
      <ul>
        {first.matchedProblems.map((problem) => (
          <li key={problem.type}>
            {first.dangerVariesDuringDay ? problemTextWithDayPeriod(problem) : problemText(problem)}
          </li>
        ))}
      </ul>
      {first.usesTreelineEstimate && <p>{TREELINE_ESTIMATE_NOTE}</p>}
      {first.isDiffuseHighDanger && first.dangerLevel !== null && <p>{diffuseDangerNote(first.dangerLevel)}</p>}
      {isGentleSlopeToEvaluate(first) && <p>{GENTLE_SLOPE_NOTE}</p>}
    </>
  )
}

function groupHeading(group: FlaggedGroup, first: SegmentAssessment): string {
  const distance = `dal km ${formatKilometers(group.startMeters)} al km ${formatKilometers(group.endMeters)}`
  return [formatLevel(first.level), distance, first.regionName].join(' · ')
}

function terrainText(terrain: Terrain): string {
  const parts = [`quota ${formatWholeNumber(terrain.elevationMeters)} m`, `pendenza ${formatWholeNumber(terrain.slopeDegrees)}°`]
  if (terrain.aspect !== null) {
    parts.push(`esposizione ${formatAspect(terrain.aspect)}`)
  }
  return parts.join(', ')
}

function dangerText(dangerLevel: DangerLevel, period: DayPeriod | null): string {
  const danger = `Grado a questa quota: ${formatDangerLevel(dangerLevel)}`
  return period === null || period === ALL_DAY ? danger : `${danger} (${formatDayPeriod(period)})`
}

function problemText(problem: AvalancheProblem): string {
  return `${formatProblemType(problem.type)}: esposizioni ${formatAspects(problem.aspects)}, ${formatElevationBand(problem.elevation)}`
}

function problemTextWithDayPeriod(problem: AvalancheProblem): string {
  return problem.period === ALL_DAY
    ? problemText(problem)
    : `${formatDayPeriod(problem.period)}: ${problemText(problem)}`
}

function diffuseDangerNote(dangerLevel: DangerLevel): string {
  return `Con grado ${String(dangerLevel.value)} il pericolo è diffuso anche dove il bollettino non indica problemi specifici.`
}

function isGentleSlopeToEvaluate(segment: SegmentAssessment): boolean {
  return (
    segment.level === 'toEvaluate' && segment.terrain !== null && segment.terrain.slopeDegrees < STEEP_SLOPE_DEGREES
  )
}

function isWithoutData(segment: SegmentAssessment): boolean {
  return segment.level === 'dataUnavailable'
}

function isOutOfCoverage(segment: SegmentAssessment): boolean {
  return segment.unavailabilityReason === 'regionNotCovered'
}

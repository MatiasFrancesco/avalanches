import type { AttentionLevel, SegmentAssessment } from './api/types'

export type FlaggedGroup = {
  segments: SegmentAssessment[]
  startMeters: number
  endMeters: number
}

const FLAGGED_LEVELS: readonly AttentionLevel[] = ['critical', 'toEvaluate']

export function flaggedSegments(segments: readonly SegmentAssessment[]): FlaggedGroup[] {
  return adjacentRuns(segments.filter(isFlagged)).map(toGroup)
}

function isFlagged(segment: SegmentAssessment): boolean {
  return FLAGGED_LEVELS.includes(segment.level)
}

function adjacentRuns(segments: readonly SegmentAssessment[]): SegmentAssessment[][] {
  const runs: SegmentAssessment[][] = []
  for (const segment of segments) {
    const lastRun = runs.at(-1)
    if (lastRun !== undefined && continuesRun(lastRun, segment)) {
      lastRun.push(segment)
    } else {
      runs.push([segment])
    }
  }
  return runs
}

function continuesRun(run: readonly SegmentAssessment[], segment: SegmentAssessment): boolean {
  const lastSegment = run.at(-1)
  return (
    lastSegment !== undefined &&
    segment.index === lastSegment.index + 1 &&
    explanationKey(segment) === explanationKey(lastSegment)
  )
}

// Il terreno cambia a ogni tratto di 50 m: la spiegazione che unisce i tratti è quella del bollettino.
function explanationKey(segment: SegmentAssessment): string {
  return JSON.stringify([
    segment.level,
    segment.regionId,
    segment.dangerLevel,
    segment.dangerLevelPeriod,
    segment.matchedProblems,
    segment.dangerVariesDuringDay,
    segment.usesTreelineEstimate,
    segment.isDiffuseHighDanger,
  ])
}

function toGroup(run: SegmentAssessment[]): FlaggedGroup {
  const first = run[0]
  const last = run[run.length - 1]
  if (first === undefined || last === undefined) {
    throw new Error('Un gruppo di tratti segnalati non può essere vuoto.')
  }
  return {
    segments: run,
    startMeters: first.distanceFromStartMeters,
    endMeters: last.distanceFromStartMeters + last.lengthMeters,
  }
}

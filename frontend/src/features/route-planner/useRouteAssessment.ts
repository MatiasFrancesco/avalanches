import { useEffect, useState } from 'react'
import type { AssessRouteResult } from './api/assessRoute'
import type { RouteAssessmentRequest } from './api/types'
import type { RouteDraft } from './routeDraftReducer'

export type AssessRoute = (request: RouteAssessmentRequest, signal: AbortSignal) => Promise<AssessRouteResult>

export type RouteAssessmentState = { kind: 'tooFewPoints' } | { kind: 'assessing' } | AssessRouteResult

export const ASSESSMENT_DEBOUNCE_MS = 500
const MIN_ROUTE_POINTS = 2
const TOO_FEW_POINTS: RouteAssessmentState = { kind: 'tooFewPoints' }
const ASSESSING: RouteAssessmentState = { kind: 'assessing' }

type SettledAssessment = { draft: RouteDraft; result: AssessRouteResult }

export function useRouteAssessment(draft: RouteDraft, assess: AssessRoute): RouteAssessmentState {
  const [settled, setSettled] = useState<SettledAssessment | null>(null)

  useEffect(() => {
    if (draft.points.length < MIN_ROUTE_POINTS) {
      return
    }
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      void assess({ outingDate: draft.outingDate, points: draft.points }, controller.signal).then((result) => {
        setSettled({ draft, result })
      })
    }, ASSESSMENT_DEBOUNCE_MS)
    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [draft, assess])

  if (draft.points.length < MIN_ROUTE_POINTS) {
    return TOO_FEW_POINTS
  }
  // Un risultato vale solo per il percorso da cui è nato: dopo una modifica si torna "in corso".
  if (settled?.draft !== draft) {
    return ASSESSING
  }
  return settled.result
}

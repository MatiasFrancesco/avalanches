import { useEffect, useState } from 'react'
import type { AssessRouteResult } from './api/assessRoute'
import type { RouteAssessmentRequest } from './api/types'

export type AssessRoute = (request: RouteAssessmentRequest, signal: AbortSignal) => Promise<AssessRouteResult>

export type RouteAssessmentState = { kind: 'tooFewPoints' } | { kind: 'assessing' } | AssessRouteResult

export const ASSESSMENT_DEBOUNCE_MS = 500
const MIN_ROUTE_POINTS = 2
const TOO_FEW_POINTS: RouteAssessmentState = { kind: 'tooFewPoints' }
const ASSESSING: RouteAssessmentState = { kind: 'assessing' }

type SettledAssessment = { routeContent: string; result: AssessRouteResult }

export function useRouteAssessment(
  { outingDate, points }: RouteAssessmentRequest,
  assess: AssessRoute,
): RouteAssessmentState {
  const [settled, setSettled] = useState<SettledAssessment | null>(null)
  const hasEnoughPoints = points.length >= MIN_ROUTE_POINTS
  // Conta il contenuto, non l'identità dell'oggetto: le modifiche che non cambiano il percorso non lo fanno rivalutare.
  const routeContent = JSON.stringify({ outingDate, points })

  useEffect(() => {
    if (!hasEnoughPoints) {
      return
    }
    const controller = new AbortController()
    const timeoutId = setTimeout(() => {
      const request = JSON.parse(routeContent) as RouteAssessmentRequest
      void assess(request, controller.signal).then((result) => {
        setSettled({ routeContent, result })
      })
    }, ASSESSMENT_DEBOUNCE_MS)
    return () => {
      clearTimeout(timeoutId)
      controller.abort()
    }
  }, [routeContent, hasEnoughPoints, assess])

  if (!hasEnoughPoints) {
    return TOO_FEW_POINTS
  }
  // Un risultato vale solo per il percorso da cui è nato: dopo una modifica si torna "in corso".
  if (settled?.routeContent !== routeContent) {
    return ASSESSING
  }
  return settled.result
}

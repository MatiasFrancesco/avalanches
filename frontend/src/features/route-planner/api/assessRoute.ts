import type { RouteAssessment, RouteAssessmentRequest } from './types'

const ROUTE_ASSESSMENTS_ENDPOINT = '/api/route-assessments'
const HTTP_BAD_REQUEST = 400

export type AssessRouteResult =
  | { kind: 'assessed'; assessment: RouteAssessment }
  | { kind: 'rejected'; errorCode: string }
  | { kind: 'failed' }

const FAILED: AssessRouteResult = { kind: 'failed' }

export async function assessRoute(request: RouteAssessmentRequest, signal?: AbortSignal): Promise<AssessRouteResult> {
  try {
    const response = await fetch(ROUTE_ASSESSMENTS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal: signal ?? null,
    })
    if (response.status === HTTP_BAD_REQUEST) {
      const problem = (await response.json()) as { errorCode: string }
      return { kind: 'rejected', errorCode: problem.errorCode }
    }
    if (!response.ok) {
      return FAILED
    }
    return { kind: 'assessed', assessment: (await response.json()) as RouteAssessment }
  } catch {
    return FAILED
  }
}

import type { RouteAssessmentState } from '../useRouteAssessment'

type AssessmentStatusProps = {
  state: RouteAssessmentState
}

const TOO_FEW_POINTS_MESSAGE = 'Aggiungi almeno due punti per valutare il percorso.'
const ASSESSING_MESSAGE = 'Valutazione del percorso in corso…'
const ROUTE_TOO_LONG_MESSAGE = 'Il percorso supera i 30 km. Accorcialo per valutarlo.'
const FAILURE_MESSAGE = 'Non è stato possibile valutare il percorso. Riprova più tardi.'
const ROUTE_TOO_LONG_CODE = 'route-too-long'

export function AssessmentStatus({ state }: AssessmentStatusProps) {
  return <p aria-live="polite">{statusMessage(state)}</p>
}

function statusMessage(state: RouteAssessmentState): string {
  switch (state.kind) {
    case 'tooFewPoints':
      return TOO_FEW_POINTS_MESSAGE
    case 'assessing':
      return ASSESSING_MESSAGE
    case 'rejected':
      // Gli altri rifiuti (data non più ammessa, coordinate) non dipendono da qualcosa che l'utente può correggere qui.
      return state.errorCode === ROUTE_TOO_LONG_CODE ? ROUTE_TOO_LONG_MESSAGE : FAILURE_MESSAGE
    case 'failed':
      return FAILURE_MESSAGE
    case 'assessed': {
      const { critical, toEvaluate } = state.assessment.summary.countsByLevel
      return `Valutazione pronta: ${String(critical)} tratti critici, ${String(toEvaluate)} da valutare.`
    }
  }
}

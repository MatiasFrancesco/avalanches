import { Separator } from '@heroui/react/separator'
import { type ReactNode, useId } from 'react'
import type { BulletinInfo as Bulletin, Equipment } from './api/types'
import { AssessmentNotes } from './components/AssessmentNotes'
import { AssessmentStatus } from './components/AssessmentStatus'
import { BulletinInfo } from './components/BulletinInfo'
import { EquipmentPanel } from './components/EquipmentPanel'
import { FlaggedSegments } from './components/FlaggedSegments'
import { Legend } from './components/Legend'
import { RouteSummary } from './components/RouteSummary'
import { UnavailableSegments } from './components/UnavailableSegments'
import type { FlaggedGroup } from './flaggedSegments'
import type { RouteAssessmentState } from './useRouteAssessment'

type PathPanelProps = {
  waypointEditor: ReactNode
  outingDatePicker: ReactNode
  bulletin: Bulletin | null
  assessment: RouteAssessmentState
  onShowOnMap: (group: FlaggedGroup) => void
  footer: ReactNode
}

export function PathPanel({
  waypointEditor,
  outingDatePicker,
  bulletin,
  assessment,
  onShowOnMap,
  footer,
}: PathPanelProps) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="flex min-w-0 flex-col gap-4 text-sm md:min-h-0">
      {/* Da 768 px scorre solo questa parte: il piede resta fermo (FR-004). */}
      <div className="flex min-w-0 flex-col gap-4 md:min-h-0 md:flex-1 md:overflow-y-auto md:p-1">
        <h2 id={headingId}>Costruisci il tuo percorso</h2>
        {waypointEditor}
        <Separator />
        <h3>Legenda</h3>
        <Legend />
        <Separator />
        {outingDatePicker}
        {bulletin !== null && <BulletinInfo bulletin={bulletin} />}
        <RouteEvaluation assessment={assessment} onShowOnMap={onShowOnMap} />
        {assessment.kind === 'assessed' && <EquipmentSection equipment={assessment.assessment.equipment} />}
      </div>
      {footer}
    </section>
  )
}

type RouteEvaluationProps = {
  assessment: RouteAssessmentState
  onShowOnMap: (group: FlaggedGroup) => void
}

function RouteEvaluation({ assessment, onShowOnMap }: RouteEvaluationProps) {
  const headingId = useId()
  const assessed = assessment.kind === 'assessed' ? assessment.assessment : null
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3 id={headingId}>Valutazione del percorso</h3>
      <AssessmentStatus state={assessment} />
      {assessed !== null && (
        <>
          <RouteSummary summary={assessed.summary} />
          <FlaggedSegments segments={assessed.segments} onShowOnMap={onShowOnMap} />
          <UnavailableSegments segments={assessed.segments} />
        </>
      )}
      <AssessmentNotes attributions={assessed?.attributions ?? []} />
    </section>
  )
}

function EquipmentSection({ equipment }: { equipment: Equipment }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-2">
      <h3 id={headingId}>Attrezzatura</h3>
      <EquipmentPanel equipment={equipment} />
    </section>
  )
}

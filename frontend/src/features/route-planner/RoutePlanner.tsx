import './RoutePlanner.css'
import { lazy, Suspense, useEffect, useId, useReducer, useState } from 'react'
import type { Equipment, GeoPoint, OutingDates, RouteAssessment } from './api/types'
import { AssessmentNotes } from './components/AssessmentNotes'
import { AssessmentStatus } from './components/AssessmentStatus'
import { BulletinInfo } from './components/BulletinInfo'
import { EquipmentPanel } from './components/EquipmentPanel'
import { FlaggedSegments } from './components/FlaggedSegments'
import { Legend } from './components/Legend'
import { OutingDatePicker } from './components/OutingDatePicker'
import { PointList } from './components/PointList'
import { RouteSummary } from './components/RouteSummary'
import { UnavailableSegments } from './components/UnavailableSegments'
import type { FlaggedGroup } from './flaggedSegments'
import { INITIAL_MAP_CENTER } from './map/initialMapView'
import { routeDraftReducer } from './routeDraftReducer'
import { type AssessRoute, type RouteAssessmentState, useRouteAssessment } from './useRouteAssessment'

// La mappa (Leaflet) si carica dopo il primo disegno della pagina; il suo spazio è riservato dal CSS (CLS).
const RouteMap = lazy(() => import('./map/RouteMap').then((module) => ({ default: module.RouteMap })))

type RoutePlannerProps = {
  loadOutingDates: () => Promise<OutingDates>
  assessRoute: AssessRoute
}

export function RoutePlanner({ loadOutingDates, assessRoute }: RoutePlannerProps) {
  const [outingDates, setOutingDates] = useState<OutingDates | null>(null)
  const [draft, dispatch] = useReducer(routeDraftReducer, { outingDate: '', points: [] })
  const [focusedGroup, setFocusedGroup] = useState<FlaggedGroup | null>(null)
  const [mapCenter, setMapCenter] = useState<GeoPoint>(INITIAL_MAP_CENTER)
  const assessment = useRouteAssessment(draft, assessRoute)
  const assessed = assessedRoute(assessment)

  useEffect(() => {
    void loadOutingDates().then((loaded) => {
      setOutingDates(loaded)
      dispatch({ type: 'setDate', outingDate: loaded.proposedDate })
    })
  }, [loadOutingDates])

  const selectedBulletin = outingDates?.dates.find((option) => option.date === draft.outingDate)?.bulletin ?? null

  return (
    <div className="route-planner">
      <div className="route-planner__setup">
        {outingDates !== null && (
          <OutingDatePicker
            dates={outingDates.dates}
            selectedDate={draft.outingDate}
            onChange={(outingDate) => {
              dispatch({ type: 'setDate', outingDate })
            }}
          />
        )}
        {selectedBulletin !== null && <BulletinInfo bulletin={selectedBulletin} />}
      </div>
      <div className="route-planner__map">
        <Suspense fallback={null}>
          <RouteMap
            onAddPoint={(point) => {
              dispatch({ type: 'addPoint', point })
            }}
            onMovePoint={(index, point) => {
              dispatch({ type: 'movePoint', index, point })
            }}
            onCenterChange={setMapCenter}
            points={draft.points}
            segments={assessed?.segments ?? []}
            focusedGroup={focusedGroup}
          />
        </Suspense>
      </div>
      <div className="route-planner__panels">
        <PointList
          points={draft.points}
          onAddAtCenter={() => {
            dispatch({ type: 'addPoint', point: mapCenter })
          }}
          onUndo={() => {
            dispatch({ type: 'undoLastPoint' })
          }}
          onClear={() => {
            dispatch({ type: 'clear' })
          }}
          onMoveToCenter={(index) => {
            dispatch({ type: 'movePoint', index, point: mapCenter })
          }}
          onRemove={(index) => {
            dispatch({ type: 'removePoint', index })
          }}
        />
        <RouteEvaluation assessment={assessment} onShowOnMap={setFocusedGroup} />
        {assessed !== null && <EquipmentSection equipment={assessed.equipment} />}
      </div>
    </div>
  )
}

type RouteEvaluationProps = {
  assessment: RouteAssessmentState
  onShowOnMap: (group: FlaggedGroup) => void
}

function RouteEvaluation({ assessment, onShowOnMap }: RouteEvaluationProps) {
  const headingId = useId()
  const assessed = assessedRoute(assessment)
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>Valutazione del percorso</h2>
      <AssessmentStatus state={assessment} />
      {assessed !== null && (
        <>
          <RouteSummary summary={assessed.summary} />
          <FlaggedSegments segments={assessed.segments} onShowOnMap={onShowOnMap} />
          <UnavailableSegments segments={assessed.segments} />
        </>
      )}
      <Legend />
      <AssessmentNotes attributions={assessed?.attributions ?? []} />
    </section>
  )
}

function EquipmentSection({ equipment }: { equipment: Equipment }) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>Attrezzatura</h2>
      <EquipmentPanel equipment={equipment} />
    </section>
  )
}

function assessedRoute(assessment: RouteAssessmentState): RouteAssessment | null {
  return assessment.kind === 'assessed' ? assessment.assessment : null
}

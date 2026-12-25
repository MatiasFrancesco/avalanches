import { lazy, Suspense, useEffect, useState } from 'react'
import type { GeoPoint, OutingDates } from './api/types'
import { OutingDatePicker } from './components/OutingDatePicker'
import type { FlaggedGroup } from './flaggedSegments'
import { INITIAL_MAP_CENTER } from './map/initialMapView'
import { PathPanel } from './PathPanel'
import type { SavedRouteStore } from './saved-routes/savedRouteStore'
import { SavedRoutesFooter } from './saved-routes/SavedRoutesFooter'
import { type AssessRoute, useRouteAssessment } from './useRouteAssessment'
import { RouteCommands } from './waypoints/RouteCommands'
import type { FindPlaces } from './waypoints/usePlaceSearch'
import { WaypointList } from './waypoints/WaypointList'
import {
  addEmptyWaypoint,
  addPoint,
  clearWaypoints,
  INITIAL_WAYPOINTS,
  moveWaypoint,
  placeWaypoint,
  removeWaypoint,
  replaceWaypoints,
  routePoints,
  undoLastPoint,
} from './waypoints/waypoints'

// La mappa (Leaflet) si carica dopo il primo disegno della pagina; il suo spazio è riservato dal CSS (CLS).
const RouteMap = lazy(() => import('./map/RouteMap').then((module) => ({ default: module.RouteMap })))

type RoutePlannerProps = {
  loadOutingDates: () => Promise<OutingDates>
  assessRoute: AssessRoute
  findPlaces: FindPlaces
  savedRouteStore: SavedRouteStore
}

export function RoutePlanner({ loadOutingDates, assessRoute, findPlaces, savedRouteStore }: RoutePlannerProps) {
  const [outingDates, setOutingDates] = useState<OutingDates | null>(null)
  const [outingDate, setOutingDate] = useState('')
  const [waypoints, setWaypoints] = useState(INITIAL_WAYPOINTS)
  // Identifica il percorso in costruzione: dopo "Cancella percorso" quello salvato non è più aperto.
  const [clearedRoutes, setClearedRoutes] = useState(0)
  // Il centro lo decide la mappa: inquadra questi punti e riporta il nuovo centro con `onCenterChange`.
  const [focusedPoints, setFocusedPoints] = useState<readonly GeoPoint[] | null>(null)
  const [focusedGroup, setFocusedGroup] = useState<FlaggedGroup | null>(null)
  const [mapCenter, setMapCenter] = useState<GeoPoint>(INITIAL_MAP_CENTER)
  const assessment = useRouteAssessment({ outingDate, points: routePoints(waypoints) }, assessRoute)

  useEffect(() => {
    void loadOutingDates().then((loaded) => {
      setOutingDates(loaded)
      setOutingDate(loaded.proposedDate)
    })
  }, [loadOutingDates])

  const selectedBulletin = outingDates?.dates.find((option) => option.date === outingDate)?.bulletin ?? null
  const placedWaypoints = waypoints.flatMap(({ position, placeName }) =>
    position === null ? [] : { position, placeName },
  )

  return (
    <div className="grid gap-4 md:min-h-0 md:flex-1 md:grid-cols-[minmax(0,2fr)_minmax(20rem,1fr)] md:grid-rows-[minmax(0,1fr)]">
      {/* Lo spazio della mappa è riservato prima che Leaflet si carichi (CLS). */}
      <div className="h-[60vh] min-h-80 md:h-auto md:min-h-0">
        <Suspense fallback={null}>
          <RouteMap
            onAddPoint={(point) => {
              setWaypoints((current) => addPoint(current, point))
            }}
            onMoveWaypoint={(id, position) => {
              setWaypoints((current) => moveWaypoint(current, id, position))
            }}
            onCenterChange={setMapCenter}
            waypoints={waypoints}
            segments={assessment.kind === 'assessed' ? assessment.assessment.segments : []}
            focusedPoints={focusedPoints}
            focusedGroup={focusedGroup}
          />
        </Suspense>
      </div>
      <PathPanel
        waypointEditor={
          <>
            <WaypointList
              waypoints={waypoints}
              findPlaces={findPlaces}
              onAdd={() => {
                setWaypoints(addEmptyWaypoint)
              }}
              onPlace={(id, location) => {
                setWaypoints((current) => placeWaypoint(current, id, location))
                setFocusedPoints([location.position])
              }}
              onMoveToCenter={(id) => {
                setWaypoints((current) => moveWaypoint(current, id, mapCenter))
              }}
              onRemove={(id) => {
                setWaypoints((current) => removeWaypoint(current, id))
              }}
            />
            <RouteCommands
              onAddAtCenter={() => {
                setWaypoints((current) => addPoint(current, mapCenter))
              }}
              onUndo={() => {
                setWaypoints(undoLastPoint)
              }}
              onClear={() => {
                setWaypoints(clearWaypoints)
                setClearedRoutes((count) => count + 1)
              }}
            />
          </>
        }
        outingDatePicker={
          outingDates !== null && (
            <OutingDatePicker dates={outingDates.dates} selectedDate={outingDate} onChange={setOutingDate} />
          )
        }
        bulletin={selectedBulletin}
        assessment={assessment}
        onShowOnMap={setFocusedGroup}
        footer={
          <SavedRoutesFooter
            key={clearedRoutes}
            waypoints={placedWaypoints}
            store={savedRouteStore}
            onOpen={(locations) => {
              setWaypoints((current) => replaceWaypoints(current, locations))
              setFocusedPoints(locations.map(({ position }) => position))
            }}
          />
        }
      />
    </div>
  )
}

import 'leaflet/dist/leaflet.css'
import './RouteMap.css'
import { divIcon, type LeafletEvent, type Path, SVG } from 'leaflet'
import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import type { GeoPoint, SegmentAssessment } from '../api/types'
import type { FlaggedGroup } from '../flaggedSegments'
import { LEVEL_STYLES } from '../levelStyles'
import type { Waypoint } from '../waypoints/waypoints'
import { groupBounds } from './groupBounds'
import { INITIAL_MAP_CENTER } from './initialMapView'
import { mapClickHandler, markerDragEndHandler } from './mapEventHandlers'
import { MAP_ATTRIBUTION, MAX_TILE_ZOOM, TILE_URL } from './mapTiles'

type RouteMapProps = {
  onAddPoint: (point: GeoPoint) => void
  onMoveWaypoint: (id: number, position: GeoPoint) => void
  onCenterChange: (center: GeoPoint) => void
  waypoints?: readonly Waypoint[]
  segments?: readonly SegmentAssessment[]
  focusedPoints?: readonly GeoPoint[] | null
  focusedGroup?: FlaggedGroup | null
}

const INITIAL_ZOOM = 9
const MAP_NAME = 'Mappa del percorso'
const ADD_POINT_KEY = 'Enter'
const SEGMENT_CLASS = 'route-segment'
const HIGHLIGHT_CLASS = 'route-segment-highlight'
const HIGHLIGHT_COLOR = '#facc15'
const HIGHLIGHT_EXTRA_WEIGHT = 8
const WAYPOINT_ICON_SIZE = 24

export function RouteMap({
  onAddPoint,
  onMoveWaypoint,
  onCenterChange,
  waypoints = [],
  segments = [],
  focusedPoints = null,
  focusedGroup = null,
}: RouteMapProps) {
  // SVG esplicito: i tratti restano elementi del DOM anche dove Leaflet ripiegherebbe sul canvas.
  const [renderer] = useState(() => new SVG())
  return (
    <div className="route-map">
      <MapContainer center={toLatLng(INITIAL_MAP_CENTER)} zoom={INITIAL_ZOOM} renderer={renderer} className="route-map__map">
        <TileLayer url={TILE_URL} attribution={MAP_ATTRIBUTION} maxZoom={MAX_TILE_ZOOM} />
        <AccessibleMapContainer />
        <AddPointOnClickOrEnter onAddPoint={onAddPoint} />
        <ReportCenter onCenterChange={onCenterChange} />
        {focusedPoints !== null && <FitPoints points={focusedPoints} />}
        {focusedGroup !== null && <FitGroup group={focusedGroup} />}
        {focusedGroup?.segments.map((segment) => (
          <SegmentHighlight key={segment.index} segment={segment} />
        ))}
        {segments.map((segment) => (
          <SegmentLine key={segment.index} segment={segment} />
        ))}
        {waypoints.map(
          ({ id, position }, index) =>
            position !== null && (
              <WaypointMarker key={id} id={id} number={index + 1} position={position} onMove={onMoveWaypoint} />
            ),
        )}
      </MapContainer>
      <div className="route-map__crosshair" aria-hidden="true" />
    </div>
  )
}

type WaypointMarkerProps = {
  id: number
  number: number
  position: GeoPoint
  onMove: RouteMapProps['onMoveWaypoint']
}

// Le tappe si gestiscono da tastiera nel pannello: i marcatori restano fuori dall'ordine di tabulazione.
function WaypointMarker({ id, number, position, onMove }: WaypointMarkerProps) {
  // Con un'icona nuova a ogni disegno Leaflet ricreerebbe il marcatore, anche mentre lo si trascina.
  const icon = useMemo(
    () => divIcon({ className: 'route-point', html: String(number), iconSize: [WAYPOINT_ICON_SIZE, WAYPOINT_ICON_SIZE] }),
    [number],
  )
  return (
    <Marker
      position={toLatLng(position)}
      icon={icon}
      title={`Tappa ${String(number)}`}
      draggable
      keyboard={false}
      eventHandlers={{ dragend: markerDragEndHandler(id, onMove) }}
    />
  )
}

// Leaflet crea da sé il contenitore, focalizzabile per la tastiera: qui gli si dà ruolo e nome accessibile.
function AccessibleMapContainer() {
  const map = useMap()
  useEffect(() => {
    const container = map.getContainer()
    container.setAttribute('role', 'region')
    container.setAttribute('aria-label', MAP_NAME)
  }, [map])
  return null
}

function AddPointOnClickOrEnter({ onAddPoint }: Pick<RouteMapProps, 'onAddPoint'>) {
  const map = useMapEvents({
    click: mapClickHandler(onAddPoint),
    keydown(event) {
      if (event.originalEvent.key === ADD_POINT_KEY) {
        const center = map.getCenter()
        onAddPoint({ latitude: center.lat, longitude: center.lng })
      }
    },
  })
  return null
}

function ReportCenter({ onCenterChange }: Pick<RouteMapProps, 'onCenterChange'>) {
  const map = useMapEvents({
    moveend() {
      const center = map.getCenter()
      onCenterChange({ latitude: center.lat, longitude: center.lng })
    },
  })
  return null
}

function FitGroup({ group }: { group: FlaggedGroup }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(groupBounds(group))
  }, [map, group])
  return null
}

// Un punto solo non ha estensione: senza un limite la mappa si avvicinerebbe tanto da nascondere i dintorni.
const FOCUSED_POINTS_MAX_ZOOM = 14

function FitPoints({ points }: { points: readonly GeoPoint[] }) {
  const map = useMap()
  useEffect(() => {
    map.fitBounds(points.map(toLatLng), { maxZoom: FOCUSED_POINTS_MAX_ZOOM })
  }, [map, points])
  return null
}

function SegmentLine({ segment }: { segment: SegmentAssessment }) {
  const style = LEVEL_STYLES[segment.level]
  return (
    <Polyline
      positions={segmentPositions(segment)}
      pathOptions={{ color: style.color, weight: style.weight, dashArray: style.dashArray }}
      className={SEGMENT_CLASS}
      interactive={false}
    />
  )
}

// Alone disegnato sotto il tratto: lo evidenzia senza cambiarne colore e tratteggio, che indicano il livello.
function SegmentHighlight({ segment }: { segment: SegmentAssessment }) {
  const weight = LEVEL_STYLES[segment.level].weight + HIGHLIGHT_EXTRA_WEIGHT
  return (
    <Polyline
      positions={segmentPositions(segment)}
      pathOptions={{ color: HIGHLIGHT_COLOR, weight }}
      className={HIGHLIGHT_CLASS}
      interactive={false}
      eventHandlers={{ add: sendToBack }}
    />
  )
}

// L'alone si aggiunge dopo i tratti: senza questo li coprirebbe.
function sendToBack(event: LeafletEvent) {
  const highlight = event.target as Path
  highlight.bringToBack()
}

function segmentPositions(segment: SegmentAssessment): [number, number][] {
  return [toLatLng(segment.start), toLatLng(segment.end)]
}

function toLatLng(point: GeoPoint): [number, number] {
  return [point.latitude, point.longitude]
}

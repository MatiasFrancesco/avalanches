import type { GeoPoint } from '../api/types'

export type Waypoint = {
  id: number
  position: GeoPoint | null
  placeName: string | null
}

export type WaypointLocation = {
  position: GeoPoint
  placeName: string | null
}

export const INITIAL_WAYPOINTS: readonly Waypoint[] = [{ id: 0, position: null, placeName: null }]

export function addPoint(waypoints: readonly Waypoint[], position: GeoPoint): readonly Waypoint[] {
  const firstEmpty = waypoints.find((waypoint) => waypoint.position === null)
  if (firstEmpty === undefined) {
    return append(waypoints, position)
  }
  return waypoints.map((waypoint) => (waypoint === firstEmpty ? { ...waypoint, position } : waypoint))
}

export function addEmptyWaypoint(waypoints: readonly Waypoint[]): readonly Waypoint[] {
  return waypoints.at(-1)?.position === null ? waypoints : append(waypoints, null)
}

export function placeWaypoint(
  waypoints: readonly Waypoint[],
  id: number,
  location: WaypointLocation,
): readonly Waypoint[] {
  return waypoints.map((waypoint) => (waypoint.id === id ? { id, ...location } : waypoint))
}

// Il nome vale per il luogo scelto: spostata sulla mappa, la tappa non è più lì.
export function moveWaypoint(waypoints: readonly Waypoint[], id: number, position: GeoPoint): readonly Waypoint[] {
  return placeWaypoint(waypoints, id, { position, placeName: null })
}

export function removeWaypoint(waypoints: readonly Waypoint[], id: number): readonly Waypoint[] {
  const remaining = waypoints.filter((waypoint) => waypoint.id !== id)
  return remaining.length > 0 ? remaining : clearWaypoints(waypoints)
}

// L'identificativo è nuovo: chi mostra le tappe non deve confonderla con una di quelle eliminate.
export function clearWaypoints(waypoints: readonly Waypoint[]): readonly Waypoint[] {
  return [{ id: nextId(waypoints), position: null, placeName: null }]
}

export function replaceWaypoints(
  waypoints: readonly Waypoint[],
  locations: readonly WaypointLocation[],
): readonly Waypoint[] {
  const firstId = nextId(waypoints)
  return locations.map((location, index) => ({ id: firstId + index, ...location }))
}

export function undoLastPoint(waypoints: readonly Waypoint[]): readonly Waypoint[] {
  const lastPlaced = waypoints.findLast((waypoint) => waypoint.position !== null)
  return lastPlaced === undefined ? waypoints : removeWaypoint(waypoints, lastPlaced.id)
}

export function placedWaypoints(waypoints: readonly Waypoint[]): WaypointLocation[] {
  return waypoints.flatMap(({ position, placeName }) => (position === null ? [] : { position, placeName }))
}

export function routePoints(waypoints: readonly Waypoint[]): GeoPoint[] {
  return placedWaypoints(waypoints).map(({ position }) => position)
}

function append(waypoints: readonly Waypoint[], position: GeoPoint | null): readonly Waypoint[] {
  return [...waypoints, { id: nextId(waypoints), position, placeName: null }]
}

function nextId(waypoints: readonly Waypoint[]): number {
  return Math.max(...waypoints.map((waypoint) => waypoint.id)) + 1
}

import type { GeoPoint } from '../api/types'
import type { Waypoint, WaypointLocation } from './waypoints'

const COORDINATE_DECIMALS = 5

export function waypointLabel({ position, placeName }: Waypoint | WaypointLocation): string {
  if (placeName !== null) {
    return placeName
  }
  return position === null ? '' : formatCoordinates(position)
}

function formatCoordinates({ latitude, longitude }: GeoPoint): string {
  return `${latitude.toFixed(COORDINATE_DECIMALS)}, ${longitude.toFixed(COORDINATE_DECIMALS)}`
}

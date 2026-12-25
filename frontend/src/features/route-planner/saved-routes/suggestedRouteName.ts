import { waypointLabel } from '../waypoints/waypointLabel'
import type { WaypointLocation } from '../waypoints/waypoints'
import { MAX_ROUTE_NAME_LENGTH } from './savedRouteStore'

export function suggestedRouteName(waypoints: readonly WaypointLocation[]): string {
  const ends = [waypoints[0], waypoints.at(-1)].filter((waypoint) => waypoint !== undefined)
  return ends.map(waypointLabel).join(' – ').slice(0, MAX_ROUTE_NAME_LENGTH)
}

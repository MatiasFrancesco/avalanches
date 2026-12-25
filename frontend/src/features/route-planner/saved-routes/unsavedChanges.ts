import type { WaypointLocation } from '../waypoints/waypoints'

export function hasUnsavedChanges(
  current: readonly WaypointLocation[],
  saved: readonly WaypointLocation[],
): boolean {
  return current.length > 0 && contentOf(current) !== contentOf(saved)
}

function contentOf(locations: readonly WaypointLocation[]): string {
  return JSON.stringify(
    locations.map(({ position, placeName }) => [position.latitude, position.longitude, placeName]),
  )
}

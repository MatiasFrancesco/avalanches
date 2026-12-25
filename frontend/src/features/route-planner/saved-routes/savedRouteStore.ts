import { isOnEarth } from '../waypoints/parseWaypointText'
import type { WaypointLocation } from '../waypoints/waypoints'

export type SavedRoute = {
  name: string
  savedAt: string
  waypoints: readonly WaypointLocation[]
}

export type SavedRouteList =
  | { kind: 'unavailable' }
  | { kind: 'listed'; routes: readonly SavedRoute[]; unreadableKeys: readonly string[] }

export type SavedRouteStore = {
  list: () => SavedRouteList
  save: (route: SavedRoute) => 'saved' | 'failed'
  remove: (key: string) => void
}

export const MAX_ROUTE_NAME_LENGTH = 80
export const MIN_WAYPOINTS = 2
const KEY_PREFIX = 'valanghe.saved-route.v1.'

export function createSavedRouteStore(openStorage: () => Storage): SavedRouteStore {
  return {
    list() {
      try {
        const storage = openStorage()
        const entries = savedRouteKeys(storage).map((key) => ({
          key,
          route: parseSavedRoute(storage.getItem(key) ?? ''),
        }))
        return {
          kind: 'listed',
          routes: entries.flatMap(({ route }) => route ?? []).toSorted(byMostRecent),
          unreadableKeys: entries.filter(({ route }) => route === null).map(({ key }) => key),
        }
      } catch {
        return { kind: 'unavailable' }
      }
    },
    save(route) {
      try {
        openStorage().setItem(savedRouteKey(route.name), JSON.stringify({ ...route, name: route.name.trim() }))
        return 'saved'
      } catch {
        return 'failed'
      }
    },
    remove(key) {
      openStorage().removeItem(key)
    },
  }
}

// Il nome è l'identità del percorso: due nomi con la stessa chiave indicano lo stesso percorso.
export function savedRouteKey(name: string): string {
  return KEY_PREFIX + name.trim().toLowerCase()
}

export function nameFromKey(key: string): string {
  return key.slice(KEY_PREFIX.length)
}

function savedRouteKeys(storage: Storage): string[] {
  return Object.keys(storage).filter((key) => key.startsWith(KEY_PREFIX))
}

function parseSavedRoute(content: string): SavedRoute | null {
  try {
    const route = JSON.parse(content) as SavedRoute
    return isValidRoute(route) ? route : null
  } catch {
    return null
  }
}

// Il contenuto può essere stato scritto da altri o rovinato: il tipo dichiarato è solo un'attesa da verificare.
function isValidRoute({ name, savedAt, waypoints }: SavedRoute): boolean {
  return (
    name.trim() !== '' &&
    name.length <= MAX_ROUTE_NAME_LENGTH &&
    !Number.isNaN(Date.parse(savedAt)) &&
    waypoints.length >= MIN_WAYPOINTS &&
    waypoints.every(isValidWaypoint)
  )
}

function isValidWaypoint({ position, placeName }: WaypointLocation): boolean {
  const hasNumericPosition = [position.latitude, position.longitude].every(Number.isFinite)
  return hasNumericPosition && isOnEarth(position) && (placeName === null || typeof placeName === 'string')
}

function byMostRecent(first: SavedRoute, second: SavedRoute): number {
  return Date.parse(second.savedAt) - Date.parse(first.savedAt)
}

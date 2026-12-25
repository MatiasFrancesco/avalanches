import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createSavedRouteStore, type SavedRoute, savedRouteKey } from './savedRouteStore'

const PUEZ_ROUTE: SavedRoute = {
  name: 'Giro del Puez',
  savedAt: '2026-12-20T08:00:00.000Z',
  waypoints: [
    { position: { latitude: 46.57521234567891, longitude: 11.672112345678901 }, placeName: 'Ortisei' },
    { position: { latitude: 46.58, longitude: 11.7 }, placeName: null },
    { position: { latitude: 46.5894, longitude: 11.8203 }, placeName: 'Rifugio Puez' },
  ],
}

describe('savedRouteStore', () => {
  const store = createSavedRouteStore(() => localStorage)

  beforeEach(() => {
    localStorage.clear()
  })

  // SC-008
  it('reads a saved route back with the same waypoints, exact coordinates and order', () => {
    expect(store.save(PUEZ_ROUTE)).toBe('saved')

    expect(listedRoutes()).toEqual([PUEZ_ROUTE])
  })

  it('lists the most recently saved route first', () => {
    const newest = { ...PUEZ_ROUTE, name: 'A', savedAt: '2026-12-25T08:00:00.000Z' }
    const oldest = { ...PUEZ_ROUTE, name: 'B', savedAt: '2026-12-01T08:00:00.000Z' }
    for (const route of [oldest, PUEZ_ROUTE, newest]) {
      store.save(route)
    }

    expect(listedRoutes()).toEqual([newest, PUEZ_ROUTE, oldest])
  })

  it('updates the route when the name differs only by case or outer spaces', () => {
    store.save(PUEZ_ROUTE)
    store.save({ ...PUEZ_ROUTE, name: ' giro del PUEZ ' })

    expect(listedRoutes()).toEqual([{ ...PUEZ_ROUTE, name: 'giro del PUEZ' }])
  })

  it('tells that a route was not saved when the storage is full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })

    expect(store.save(PUEZ_ROUTE)).toBe('failed')
  })

  it('tells an inaccessible storage apart from an empty list', () => {
    const blockedStore = createSavedRouteStore(() => {
      throw new DOMException('Access denied', 'SecurityError')
    })

    expect(blockedStore.list()).toEqual({ kind: 'unavailable' })
  })

  it('still lists the other routes when one is unreadable', () => {
    store.save(PUEZ_ROUTE)
    localStorage.setItem('valanghe.saved-route.v1.rovinato', '{ non è JSON')

    expect(listedRoutes()).toEqual([PUEZ_ROUTE])
  })

  it('reports the key of an unreadable route without deleting it', () => {
    localStorage.setItem('valanghe.saved-route.v1.rovinato', '{ non è JSON')

    expect(store.list()).toMatchObject({ unreadableKeys: ['valanghe.saved-route.v1.rovinato'] })
    expect(localStorage.getItem('valanghe.saved-route.v1.rovinato')).toBe('{ non è JSON')
  })

  it.each([
    ['has an empty name', { ...PUEZ_ROUTE, name: ' ' }],
    ['has a name over the maximum length', { ...PUEZ_ROUTE, name: 'O'.repeat(81) }],
    ['has no valid saving time', { ...PUEZ_ROUTE, savedAt: 'ieri' }],
    ['has less than two waypoints', { ...PUEZ_ROUTE, waypoints: PUEZ_ROUTE.waypoints.slice(0, 1) }],
    ['has a waypoint out of range', withExtraWaypoint({ position: { latitude: 95, longitude: 11 }, placeName: null })],
    ['has a place name that is not text', withExtraWaypoint({ ...PUEZ_ROUTE.waypoints[0], placeName: 7 })],
    ['has coordinates written as text', withExtraWaypoint({ position: { latitude: '46', longitude: '11' }, placeName: null })],
  ])('reports as unreadable a route that %s', (_reason, content) => {
    localStorage.setItem('valanghe.saved-route.v1.rovinato', JSON.stringify(content))

    expect(store.list()).toEqual({
      kind: 'listed',
      routes: [],
      unreadableKeys: ['valanghe.saved-route.v1.rovinato'],
    })
  })

  it('removes only the entry with the given key', () => {
    store.save(PUEZ_ROUTE)
    store.save({ ...PUEZ_ROUTE, name: 'Da eliminare' })

    store.remove(savedRouteKey('Da eliminare'))

    expect(listedRoutes()).toEqual([PUEZ_ROUTE])
  })

  function withExtraWaypoint(waypoint: object) {
    return { ...PUEZ_ROUTE, waypoints: [...PUEZ_ROUTE.waypoints, waypoint] }
  }

  function listedRoutes() {
    const list = store.list()
    return list.kind === 'listed' ? list.routes : list.kind
  }
})

import type { GeoPoint } from './api/types'

export type RouteDraft = {
  outingDate: string
  points: GeoPoint[]
}

export type RouteDraftAction =
  | { type: 'addPoint'; point: GeoPoint }
  | { type: 'undoLastPoint' }
  | { type: 'movePoint'; index: number; point: GeoPoint }
  | { type: 'removePoint'; index: number }
  | { type: 'clear' }
  | { type: 'setDate'; outingDate: string }

export function routeDraftReducer(draft: RouteDraft, action: RouteDraftAction): RouteDraft {
  switch (action.type) {
    case 'addPoint':
      return { ...draft, points: [...draft.points, action.point] }
    case 'undoLastPoint':
      return { ...draft, points: draft.points.slice(0, -1) }
    case 'movePoint':
      return { ...draft, points: draft.points.with(action.index, action.point) }
    case 'removePoint':
      return { ...draft, points: draft.points.toSpliced(action.index, 1) }
    case 'clear':
      return { ...draft, points: [] }
    case 'setDate':
      return { ...draft, outingDate: action.outingDate }
  }
}

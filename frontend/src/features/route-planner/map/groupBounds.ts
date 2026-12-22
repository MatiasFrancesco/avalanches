import type { FlaggedGroup } from '../flaggedSegments'

export type Bounds = [[number, number], [number, number]]

export function groupBounds(group: FlaggedGroup): Bounds {
  const points = group.segments.flatMap((segment) => [segment.start, segment.end])
  const latitudes = points.map((point) => point.latitude)
  const longitudes = points.map((point) => point.longitude)
  return [
    [Math.min(...latitudes), Math.min(...longitudes)],
    [Math.max(...latitudes), Math.max(...longitudes)],
  ]
}

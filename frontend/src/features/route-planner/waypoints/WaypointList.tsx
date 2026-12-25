import { Button } from '@heroui/react/button'
import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { PlaceSearchAttribution } from './PlaceSearchAttribution'
import type { FindPlaces } from './usePlaceSearch'
import { WaypointField } from './WaypointField'
import type { Waypoint, WaypointLocation } from './waypoints'

type WaypointListProps = {
  waypoints: readonly Waypoint[]
  findPlaces: FindPlaces
  onAdd: () => void
  onPlace: (id: number, location: WaypointLocation) => void
  onMoveToCenter: (id: number) => void
  onRemove: (id: number) => void
}

export function WaypointList({ waypoints, findPlaces, onAdd, onPlace, onMoveToCenter, onRemove }: WaypointListProps) {
  const list = useRef<HTMLOListElement>(null)

  function addAndFocus() {
    flushSync(onAdd)
    fields().at(-1)?.focus()
  }

  // Il pulsante premuto sparisce con la sua tappa: senza questo chi usa la tastiera perderebbe il focus.
  function removeAndFocusNeighbor(id: number, index: number) {
    flushSync(() => {
      onRemove(id)
    })
    const nextOrPrevious = fields()[index] ?? fields().at(-1)
    nextOrPrevious?.focus()
  }

  function fields(): HTMLInputElement[] {
    return [...(list.current?.querySelectorAll('input') ?? [])]
  }

  return (
    <div className="flex flex-col gap-3">
      <ol ref={list} aria-label="Tappe del percorso" className="flex flex-col gap-3">
        {waypoints.map((waypoint, index) => (
          <li key={waypoint.id}>
            <WaypointField
              waypoint={waypoint}
              number={index + 1}
              findPlaces={findPlaces}
              onPlace={(location) => {
                onPlace(waypoint.id, location)
              }}
              onMoveToCenter={() => {
                onMoveToCenter(waypoint.id)
              }}
              onRemove={() => {
                removeAndFocusNeighbor(waypoint.id, index)
              }}
            />
          </li>
        ))}
      </ol>
      <PlaceSearchAttribution />
      <Button variant="secondary" fullWidth onPress={addAndFocus}>
        Aggiungi tappa
      </Button>
    </div>
  )
}

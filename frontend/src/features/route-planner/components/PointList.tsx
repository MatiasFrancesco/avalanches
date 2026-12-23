import { useRef } from 'react'
import type { GeoPoint } from '../api/types'

type PointListProps = {
  points: readonly GeoPoint[]
  onMoveToCenter: (index: number) => void
  onRemove: (index: number) => void
  onAddAtCenter: () => void
  onUndo: () => void
  onClear: () => void
}

const COORDINATE_DECIMALS = 5

export function PointList({ points, onMoveToCenter, onRemove, onAddAtCenter, onUndo, onClear }: PointListProps) {
  const addButton = useRef<HTMLButtonElement>(null)

  function removePoint(index: number) {
    onRemove(index)
    // Il pulsante dell'ultimo punto sparisce con lui: senza questo chi usa la tastiera perderebbe il focus.
    if (index === points.length - 1) {
      addButton.current?.focus()
    }
  }

  return (
    <>
      <div role="group" aria-label="Comandi del percorso">
        <button ref={addButton} type="button" onClick={onAddAtCenter}>
          Aggiungi punto al centro
        </button>
        <button type="button" onClick={onUndo}>
          Annulla ultimo punto
        </button>
        <button type="button" onClick={onClear}>
          Cancella percorso
        </button>
      </div>
      <ol aria-label="Punti del percorso">
        {points.map((point, index) => (
          <li key={index}>
            <span>{`Punto ${String(index + 1)}: ${formatCoordinates(point)}`}</span>
            <button
              type="button"
              onClick={() => {
                onMoveToCenter(index)
              }}
            >
              Sposta al centro della mappa
            </button>
            <button
              type="button"
              onClick={() => {
                removePoint(index)
              }}
            >
              Rimuovi
            </button>
          </li>
        ))}
      </ol>
    </>
  )
}

function formatCoordinates(point: GeoPoint): string {
  return `${point.latitude.toFixed(COORDINATE_DECIMALS)}, ${point.longitude.toFixed(COORDINATE_DECIMALS)}`
}

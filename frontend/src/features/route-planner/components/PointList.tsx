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
  return (
    <>
      <div role="group" aria-label="Comandi del percorso">
        <button type="button" onClick={onAddAtCenter}>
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
                onRemove(index)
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

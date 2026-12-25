import { Button } from '@heroui/react/button'

type RouteCommandsProps = {
  onAddAtCenter: () => void
  onUndo: () => void
  onClear: () => void
}

export function RouteCommands({ onAddAtCenter, onUndo, onClear }: RouteCommandsProps) {
  return (
    <div role="group" aria-label="Comandi del percorso" className="flex flex-wrap gap-2">
      <Button size="sm" variant="outline" onPress={onAddAtCenter}>
        Aggiungi punto al centro
      </Button>
      <Button size="sm" variant="outline" onPress={onUndo}>
        Annulla ultimo punto
      </Button>
      <Button size="sm" variant="outline" onPress={onClear}>
        Cancella percorso
      </Button>
    </div>
  )
}

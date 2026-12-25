import { Button } from '@heroui/react/button'
import { Modal } from '@heroui/react/modal'
import { useState } from 'react'
import { ConfirmationDialog } from './ConfirmationDialog'
import { nameFromKey, type SavedRoute, savedRouteKey, type SavedRouteStore } from './savedRouteStore'

type SavedRoutesDialogProps = {
  store: SavedRouteStore
  hasUnsavedChanges: boolean
  onOpen: (route: SavedRoute) => void
  onRemoved: (name: string) => void
  onClose: () => void
}

type Confirmation = { question: string; confirmLabel: string; onConfirm: () => void }

const SAVING_DATE_FORMAT = new Intl.DateTimeFormat('it-IT', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'Europe/Rome',
})

export function SavedRoutesDialog({ store, hasUnsavedChanges, onOpen, onRemoved, onClose }: SavedRoutesDialogProps) {
  const [list, setList] = useState(() => store.list())
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)

  function backToList() {
    setConfirmation(null)
  }

  function askToRemove(name: string) {
    setConfirmation({
      question: `Vuoi eliminare «${name}»? Non si può annullare.`,
      confirmLabel: 'Elimina',
      onConfirm: () => {
        store.remove(savedRouteKey(name))
        onRemoved(name)
        setList(store.list())
        backToList()
      },
    })
  }

  function askToReplaceWith(route: SavedRoute) {
    setConfirmation({
      question: 'Il percorso attuale ha modifiche non salvate. Vuoi sostituirlo?',
      confirmLabel: 'Sostituisci',
      onConfirm: () => {
        onOpen(route)
      },
    })
  }

  return (
    <Modal.Backdrop isOpen onOpenChange={confirmation !== null ? backToList : onClose}>
      <Modal.Container>
        {confirmation !== null ? (
          <ConfirmationDialog {...confirmation} onCancel={backToList} />
        ) : (
          <Modal.Dialog>
            <Modal.Header>
              <Modal.Heading>Percorsi salvati</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              {list.kind === 'unavailable' && <p>I percorsi salvati non sono accessibili in questo browser.</p>}
              {list.kind === 'listed' && (
                <SavedRoutes
                  routes={list.routes}
                  unreadableNames={list.unreadableKeys.map(nameFromKey)}
                  onOpen={hasUnsavedChanges ? askToReplaceWith : onOpen}
                  onRemove={askToRemove}
                />
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="tertiary" onPress={onClose}>
                Chiudi
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        )}
      </Modal.Container>
    </Modal.Backdrop>
  )
}

type SavedRoutesProps = {
  routes: readonly SavedRoute[]
  unreadableNames: readonly string[]
  onOpen: (route: SavedRoute) => void
  onRemove: (name: string) => void
}

function SavedRoutes({ routes, unreadableNames, onOpen, onRemove }: SavedRoutesProps) {
  if (routes.length === 0 && unreadableNames.length === 0) {
    return <p>Non hai ancora percorsi salvati su questo dispositivo.</p>
  }
  return (
    <ul className="flex flex-col gap-3">
      {routes.map((route) => (
        <li key={savedRouteKey(route.name)} className="flex flex-col gap-1">
          <p className="font-medium wrap-anywhere text-foreground">{route.name}</p>
          <p className="text-xs">
            {`${String(route.waypoints.length)} tappe · salvato il ${SAVING_DATE_FORMAT.format(new Date(route.savedAt))}`}
          </p>
          <div className="flex gap-2">
            <RouteButton
              action="Apri"
              name={route.name}
              onPress={() => {
                onOpen(route)
              }}
            />
            <RouteButton
              action="Elimina"
              name={route.name}
              onPress={() => {
                onRemove(route.name)
              }}
            />
          </div>
        </li>
      ))}
      {unreadableNames.map((name) => (
        <li key={savedRouteKey(name)} className="flex flex-col gap-1">
          <p>Un percorso salvato non è più leggibile.</p>
          <RouteButton
            action="Elimina"
            name={name}
            onPress={() => {
              onRemove(name)
            }}
          />
        </li>
      ))}
    </ul>
  )
}

function RouteButton({ action, name, onPress }: { action: string; name: string; onPress: () => void }) {
  return (
    <Button size="sm" variant="outline" aria-label={`${action} ${name}`} onPress={onPress}>
      {action}
    </Button>
  )
}

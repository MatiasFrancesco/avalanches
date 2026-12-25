import { Button } from '@heroui/react/button'
import { lazy, Suspense, useState } from 'react'
import type { WaypointLocation } from '../waypoints/waypoints'
import {
  MIN_WAYPOINTS,
  type SavedRoute,
  savedRouteKey,
  type SavedRouteList,
  type SavedRouteStore,
} from './savedRouteStore'
import { suggestedRouteName } from './suggestedRouteName'
import { hasUnsavedChanges } from './unsavedChanges'

// Le finestre si caricano alla prima apertura: non devono ritardare la mappa (research R10).
const SaveRouteDialog = lazy(() =>
  import('./SaveRouteDialog').then((module) => ({ default: module.SaveRouteDialog })),
)
const SavedRoutesDialog = lazy(() =>
  import('./SavedRoutesDialog').then((module) => ({ default: module.SavedRoutesDialog })),
)

type SavedRoutesFooterProps = {
  waypoints: readonly WaypointLocation[]
  store: SavedRouteStore
  onOpen: (waypoints: readonly WaypointLocation[]) => void
}

export function SavedRoutesFooter({ waypoints, store, onOpen }: SavedRoutesFooterProps) {
  const [openDialog, setOpenDialog] = useState<'save' | 'list' | null>(null)
  const [savedName, setSavedName] = useState<string | null>(null)
  const [openRoute, setOpenRoute] = useState<SavedRoute | null>(null)
  const canSave = waypoints.length >= MIN_WAYPOINTS

  function save(name: string) {
    const route = { name, savedAt: new Date().toISOString(), waypoints }
    const outcome = store.save(route)
    if (outcome === 'saved') {
      setOpenRoute(route)
      setSavedName(name)
      setOpenDialog(null)
    }
    return outcome
  }

  function open(route: SavedRoute) {
    setOpenRoute(route)
    setSavedName(null)
    setOpenDialog(null)
    onOpen(route.waypoints)
  }

  function isOpenRoute(name: string): boolean {
    return openRoute !== null && savedRouteKey(openRoute.name) === savedRouteKey(name)
  }

  function replacesOtherRoute(name: string): boolean {
    return !isOpenRoute(name) && usedKeys(store.list()).includes(savedRouteKey(name))
  }

  return (
    <div className="flex flex-col gap-2">
      <div aria-live="polite" className="text-xs wrap-anywhere">
        {savedName !== null && <p>{`Percorso «${savedName}» salvato su questo dispositivo.`}</p>}
      </div>
      {!canSave && <p className="text-xs">Servono almeno due tappe per salvare.</p>}
      <div className="flex justify-between gap-2">
        <Button
          variant="outline"
          onPress={() => {
            setOpenDialog('list')
          }}
        >
          Percorsi salvati
        </Button>
        <Button
          isDisabled={!canSave}
          onPress={() => {
            setOpenDialog('save')
          }}
        >
          Salva
        </Button>
      </div>
      <Suspense fallback={null}>
        {openDialog === 'save' && (
          <SaveRouteDialog
            proposedName={openRoute?.name ?? suggestedRouteName(waypoints)}
            replacesOtherRoute={replacesOtherRoute}
            onSave={save}
            onClose={() => {
              setOpenDialog(null)
            }}
          />
        )}
        {openDialog === 'list' && (
          <SavedRoutesDialog
            store={store}
            hasUnsavedChanges={hasUnsavedChanges(waypoints, openRoute?.waypoints ?? [])}
            onOpen={open}
            onRemoved={(name) => {
              if (isOpenRoute(name)) {
                setOpenRoute(null)
              }
            }}
            onClose={() => {
              setOpenDialog(null)
            }}
          />
        )}
      </Suspense>
    </div>
  )
}

function usedKeys(list: SavedRouteList): readonly string[] {
  if (list.kind === 'unavailable') {
    return []
  }
  return [...list.routes.map(({ name }) => savedRouteKey(name)), ...list.unreadableKeys]
}

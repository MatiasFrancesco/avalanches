import { Button } from '@heroui/react/button'
import { ComboBox } from '@heroui/react/combo-box'
import { FieldError } from '@heroui/react/field-error'
import { Input } from '@heroui/react/input'
import { Label } from '@heroui/react/label'
import { ListBox } from '@heroui/react/list-box'
import { ListBoxItem } from '@heroui/react/list-box-item'
import { use, useEffect, useState } from 'react'
import { ComboBoxStateContext, type Key } from 'react-aria-components'
import type { Place } from '../api/types'
import { parseWaypointText } from './parseWaypointText'
import { type FindPlaces, usePlaceSearch } from './usePlaceSearch'
import { confirmationError, searchError } from './waypointFieldError'
import { waypointLabel } from './waypointLabel'
import type { Waypoint, WaypointLocation } from './waypoints'

type WaypointFieldProps = {
  waypoint: Waypoint
  number: number
  findPlaces: FindPlaces
  onPlace: (location: WaypointLocation) => void
  onMoveToCenter: () => void
  onRemove: () => void
}

const CROSSHAIR_ICON = 'M3.5 8a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0M8 1v4M8 11v4M1 8h4M11 8h4'
const CROSS_ICON = 'M3.5 3.5l9 9M12.5 3.5l-9 9'
const MAX_PLACE_TEXT_LENGTH = 200
const NO_PLACES: readonly Place[] = []

export function WaypointField({ waypoint, number, findPlaces, onPlace, onMoveToCenter, onRemove }: WaypointFieldProps) {
  const [typedText, setTypedText] = useState<string | null>(null)
  const [confirmedText, setConfirmedText] = useState<string | null>(null)
  const search = usePlaceSearch(typedText ?? '', findPlaces)
  const places = search.kind === 'found' ? search.places : NO_PLACES
  const waypointText = parseWaypointText(typedText ?? '')
  const isConfirmed = typedText !== null && typedText === confirmedText
  const error = searchError(search) ?? (isConfirmed ? confirmationError(waypointText, search) : null)
  const name = `tappa ${String(number)}`

  function choosePlace(index: Key | null) {
    const place = places.find((_, placeIndex) => placeIndex === index)
    if (place !== undefined) {
      onPlace({ position: place.position, placeName: place.name })
      setTypedText(null)
    }
  }

  function confirmText() {
    setConfirmedText(typedText)
    if (waypointText.kind === 'coordinates') {
      onPlace({ position: waypointText.position, placeName: null })
      setTypedText(null)
    }
  }

  return (
    <div className="flex items-start gap-1">
      <ComboBox
        allowsCustomValue
        menuTrigger="manual"
        items={places}
        selectedKey={null}
        onSelectionChange={choosePlace}
        inputValue={typedText ?? waypointLabel(waypoint)}
        onInputChange={setTypedText}
        onBlur={() => {
          setTypedText(null)
        }}
        isInvalid={error !== null}
        validationBehavior="aria"
        className="min-w-0 flex-1"
      >
        <Label>{`Tappa ${String(number)}`}</Label>
        <Input
          placeholder="Indirizzo o coordinate"
          maxLength={MAX_PLACE_TEXT_LENGTH}
          // In cattura: altrimenti il ComboBox chiuderebbe l'elenco da cui si chiede di scegliere.
          onKeyDownCapture={(event) => {
            const hasFocusedOption = event.currentTarget.hasAttribute('aria-activedescendant')
            if (event.key === 'Enter' && !hasFocusedOption) {
              event.stopPropagation()
              confirmText()
            }
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setTypedText(null)
            }
          }}
        />
        <div aria-live="polite" className="text-xs">
          <FieldError>{error}</FieldError>
          {search.kind === 'searching' && <p>Ricerca in corso…</p>}
        </div>
        <OpenWhenPlacesArrive places={places} />
        <ComboBox.Popover>
          <ListBox>
            {places.map(({ name: placeName, detail }, index) => (
              <ListBoxItem key={index} id={index} textValue={placeName}>
                <div className="flex flex-col">
                  <div>{placeName}</div>
                  <div className="text-xs text-muted">{detail}</div>
                </div>
              </ListBoxItem>
            ))}
          </ListBox>
        </ComboBox.Popover>
      </ComboBox>
      {/* Il margine è l'altezza dell'etichetta: i pulsanti restano accanto al campo anche con un messaggio sotto. */}
      <div className="mt-6 flex gap-1">
        <IconButton label={`Sposta la ${name} al centro della mappa`} icon={CROSSHAIR_ICON} onPress={onMoveToCenter} />
        <IconButton label={`Rimuovi la ${name}`} icon={CROSS_ICON} onPress={onRemove} />
      </div>
    </div>
  )
}

// Il ComboBox apre l'elenco solo mentre si scrive, ma i luoghi arrivano dopo l'ultima battuta.
function OpenWhenPlacesArrive({ places }: { places: readonly Place[] }) {
  const comboBox = use(ComboBoxStateContext)
  useEffect(() => {
    if (places.length > 0) {
      comboBox?.open(null, 'input')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lo stato del ComboBox cambia a ogni disegno: conta solo l'arrivo dei luoghi
  }, [places])
  return null
}

type IconButtonProps = {
  label: string
  icon: string
  onPress: () => void
}

function IconButton({ label, icon, onPress }: IconButtonProps) {
  return (
    <Button isIconOnly variant="ghost" aria-label={label} onPress={onPress}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d={icon} />
      </svg>
    </Button>
  )
}

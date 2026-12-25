import { Button } from '@heroui/react/button'
import { Description } from '@heroui/react/description'
import { FieldError } from '@heroui/react/field-error'
import { Input } from '@heroui/react/input'
import { Label } from '@heroui/react/label'
import { Modal } from '@heroui/react/modal'
import { TextField } from '@heroui/react/textfield'
import { useState } from 'react'
import { ConfirmationDialog } from './ConfirmationDialog'
import { MAX_ROUTE_NAME_LENGTH } from './savedRouteStore'

type SaveRouteDialogProps = {
  proposedName: string
  replacesOtherRoute: (name: string) => boolean
  onSave: (name: string) => 'saved' | 'failed'
  onClose: () => void
}

const MISSING_NAME = 'Scrivi un nome per il percorso.'
const SAVING_FAILED =
  'Il percorso non è stato salvato: la memoria del dispositivo non è disponibile o è piena.'

export function SaveRouteDialog({ proposedName, replacesOtherRoute, onSave, onClose }: SaveRouteDialogProps) {
  const [typedName, setTypedName] = useState(proposedName)
  const [error, setError] = useState<string | null>(null)
  const [isConfirming, setIsConfirming] = useState(false)
  const name = typedName.trim()

  function submit() {
    if (name === '') {
      setError(MISSING_NAME)
    } else if (replacesOtherRoute(name)) {
      setIsConfirming(true)
    } else {
      save()
    }
  }

  function save() {
    if (onSave(name) === 'failed') {
      setIsConfirming(false)
      setError(SAVING_FAILED)
    }
  }

  return (
    <Modal.Backdrop
      isOpen
      onOpenChange={() => {
        if (isConfirming) {
          setIsConfirming(false)
        } else {
          onClose()
        }
      }}
    >
      <Modal.Container size="sm">
        {isConfirming ? (
          <ConfirmationDialog
            question={`Esiste già un percorso «${name}». Vuoi sostituirlo?`}
            confirmLabel="Sostituisci"
            onConfirm={save}
            onCancel={() => {
              setIsConfirming(false)
            }}
          />
        ) : (
          <Modal.Dialog>
            <form
              onSubmit={(event) => {
                event.preventDefault()
                submit()
              }}
            >
              <Modal.Header>
                <Modal.Heading>Salva percorso</Modal.Heading>
              </Modal.Header>
              <Modal.Body>
                <TextField value={typedName} onChange={setTypedName} isInvalid={error !== null} validationBehavior="aria">
                  <Label>Nome del percorso</Label>
                  <Input maxLength={MAX_ROUTE_NAME_LENGTH} />
                  <Description>Il percorso resta solo su questo dispositivo, in questo browser.</Description>
                  <FieldError>{error}</FieldError>
                </TextField>
              </Modal.Body>
              <Modal.Footer>
                <Button variant="tertiary" onPress={onClose}>
                  Annulla
                </Button>
                <Button type="submit">Salva</Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        )}
      </Modal.Container>
    </Modal.Backdrop>
  )
}

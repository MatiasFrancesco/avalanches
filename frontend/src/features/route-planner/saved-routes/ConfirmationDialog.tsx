import { Button } from '@heroui/react/button'
import { Modal } from '@heroui/react/modal'

type ConfirmationDialogProps = {
  question: string
  confirmLabel: string
  onConfirm: () => void
  onCancel: () => void
}

// Solo il contenuto: prende il posto della finestra che pone la domanda, così non sono mai aperte in due.
export function ConfirmationDialog({ question, confirmLabel, onConfirm, onCancel }: ConfirmationDialogProps) {
  return (
    <Modal.Dialog role="alertdialog">
      <Modal.Header>
        <Modal.Heading className="wrap-anywhere">{question}</Modal.Heading>
      </Modal.Header>
      <Modal.Footer>
        <Button variant="tertiary" onPress={onCancel}>
          Annulla
        </Button>
        <Button variant="danger" onPress={onConfirm}>
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal.Dialog>
  )
}

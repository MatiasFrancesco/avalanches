import { Alert } from '@heroui/react/alert'

const DISCLAIMER_TEXT =
  'Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. ' +
  'Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.'

export function Disclaimer() {
  return (
    <Alert status="warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{DISCLAIMER_TEXT}</Alert.Description>
      </Alert.Content>
    </Alert>
  )
}

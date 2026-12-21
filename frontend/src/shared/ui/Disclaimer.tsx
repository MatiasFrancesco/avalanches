export const DISCLAIMER_TEXT =
  'Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. ' +
  'Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.'

export function Disclaimer() {
  return <p className="disclaimer">{DISCLAIMER_TEXT}</p>
}

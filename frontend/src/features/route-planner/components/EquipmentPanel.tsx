import { useId } from 'react'
import type { AvalancheProblemType, Equipment } from '../api/types'
import { formatEquipmentItem } from '../formatting/equipmentItem'
import { formatProblemType } from '../formatting/problemType'

type EquipmentPanelProps = {
  equipment: Equipment
}

const NO_PROBLEMS =
  "Il percorso non incrocia problemi valanghivi del bollettino: porta comunque il kit obbligatorio. L'assenza di segnalazioni non significa assenza di pericolo."

const IGNORED_SEGMENTS = 'I suggerimenti non tengono conto dei tratti senza dati.'

export function EquipmentPanel({ equipment }: EquipmentPanelProps) {
  const hasProblems = equipment.suggestions.length > 0 || equipment.advice.length > 0

  return (
    <>
      <TitledList title="Obbligatoria" items={equipment.mandatory.map(formatEquipmentItem)} />
      <TitledList
        title="Consigliata"
        items={equipment.suggestions.map(
          ({ item, motivatedBy }) => `${formatEquipmentItem(item)} — per: ${problemNames(motivatedBy)}`,
        )}
      />
      <TitledList
        title="Consigli"
        items={equipment.advice.map(({ text, motivatedBy }) => `${formatProblemType(motivatedBy)}: ${text}`)}
      />
      {!hasProblems && <p>{NO_PROBLEMS}</p>}
      {equipment.ignoresUnavailableSegments && <p>{IGNORED_SEGMENTS}</p>}
    </>
  )
}

function TitledList({ title, items }: { title: string; items: readonly string[] }) {
  const headingId = useId()

  if (items.length === 0) {
    return null
  }

  return (
    <>
      <h3 id={headingId}>{title}</h3>
      <ul aria-labelledby={headingId}>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  )
}

function problemNames(problems: readonly AvalancheProblemType[]): string {
  return problems.map((problem) => formatProblemType(problem).toLowerCase()).join(', ')
}

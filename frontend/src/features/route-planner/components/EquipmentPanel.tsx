import type { AvalancheProblemType, Equipment } from '../api/types'
import { formatEquipmentItem } from '../formatting/equipmentItem'
import { formatProblemType } from '../formatting/problemType'
import { TitledList } from './TitledList'

type EquipmentPanelProps = {
  equipment: Equipment
}

const CARRY_MANDATORY_KIT =
  "porta comunque il kit obbligatorio. L'assenza di segnalazioni non significa assenza di pericolo."
const NO_PROBLEMS = `Il percorso non incrocia problemi valanghivi del bollettino: ${CARRY_MANDATORY_KIT}`
const NO_PROBLEMS_WHERE_ASSESSED = `Nei tratti con dati il percorso non incrocia problemi valanghivi del bollettino: ${CARRY_MANDATORY_KIT}`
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
      {!hasProblems && <p>{equipment.ignoresUnavailableSegments ? NO_PROBLEMS_WHERE_ASSESSED : NO_PROBLEMS}</p>}
      {equipment.ignoresUnavailableSegments && <p>{IGNORED_SEGMENTS}</p>}
    </>
  )
}

function problemNames(problems: readonly AvalancheProblemType[]): string {
  return problems.map((problem) => formatProblemType(problem).toLowerCase()).join(', ')
}

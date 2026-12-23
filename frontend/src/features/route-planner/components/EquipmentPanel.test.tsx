import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Equipment } from '../api/types'
import { EquipmentPanel } from './EquipmentPanel'

const MANDATORY_ONLY: Equipment = {
  mandatory: ['avalancheTransceiver', 'shovel', 'probe'],
  suggestions: [],
  advice: [],
  ignoresUnavailableSegments: false,
}

describe('EquipmentPanel', () => {
  it('lists the mandatory kit', () => {
    render(<EquipmentPanel equipment={MANDATORY_ONLY} />)

    expect(itemsOf('Obbligatoria')).toEqual(['ARTVA', 'Pala', 'Sonda'])
  })

  it('titles each list with a visible heading', () => {
    const equipment: Equipment = {
      ...MANDATORY_ONLY,
      suggestions: [{ item: 'helmet', motivatedBy: ['windSlab'] }],
      advice: [{ text: 'Evita i pendii sotto le fessure.', motivatedBy: 'glidingSnow' }],
    }

    render(<EquipmentPanel equipment={equipment} />)

    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Obbligatoria',
      'Consigliata',
      'Consigli',
    ])
  })

  it('lists suggestions with their motivating problems', () => {
    const equipment: Equipment = {
      ...MANDATORY_ONLY,
      suggestions: [
        { item: 'airbagPack', motivatedBy: ['windSlab', 'persistentWeakLayers'] },
        { item: 'headlamp', motivatedBy: ['wetSnow'] },
      ],
    }

    render(<EquipmentPanel equipment={equipment} />)

    expect(itemsOf('Consigliata')).toEqual([
      'Zaino airbag — per: neve ventata, strati deboli persistenti',
      'Lampada frontale — per: neve bagnata',
    ])
  })

  it('omits the advice list when there is no advice', () => {
    render(<EquipmentPanel equipment={{ ...MANDATORY_ONLY, suggestions: [{ item: 'helmet', motivatedBy: ['windSlab'] }] }} />)

    expect(screen.queryByRole('heading', { name: 'Consigli' })).not.toBeInTheDocument()
  })

  it('lists advice', () => {
    const equipment: Equipment = {
      ...MANDATORY_ONLY,
      advice: [{ text: 'Evita i pendii sotto le fessure di slittamento.', motivatedBy: 'glidingSnow' }],
    }

    render(<EquipmentPanel equipment={equipment} />)

    expect(itemsOf('Consigli')).toEqual(['Valanghe di slittamento: Evita i pendii sotto le fessure di slittamento.'])
  })

  it('shows the no-problems message', () => {
    render(<EquipmentPanel equipment={MANDATORY_ONLY} />)

    expect(
      screen.getByText(
        "Il percorso non incrocia problemi valanghivi del bollettino: porta comunque il kit obbligatorio. L'assenza di segnalazioni non significa assenza di pericolo.",
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Consigliata' })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Consigli' })).not.toBeInTheDocument()
  })

  it('limits the no-problems message to the segments with data', () => {
    render(<EquipmentPanel equipment={{ ...MANDATORY_ONLY, ignoresUnavailableSegments: true }} />)

    expect(
      screen.getByText(
        "Nei tratti con dati il percorso non incrocia problemi valanghivi del bollettino: porta comunque il kit obbligatorio. L'assenza di segnalazioni non significa assenza di pericolo.",
      ),
    ).toBeInTheDocument()
  })

  it('shows the ignored-segments note', () => {
    render(<EquipmentPanel equipment={{ ...MANDATORY_ONLY, ignoresUnavailableSegments: true }} />)

    expect(screen.getByText('I suggerimenti non tengono conto dei tratti senza dati.')).toBeInTheDocument()
  })
})

function itemsOf(listName: string) {
  return within(screen.getByRole('list', { name: listName }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)
}

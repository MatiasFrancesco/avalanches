import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AssessmentNotes } from './AssessmentNotes'

describe('AssessmentNotes', () => {
  it('shows the limit about slopes above the route', () => {
    render(<AssessmentNotes attributions={[]} />)

    expect(
      screen.getByText(
        'La valutazione considera solo il terreno su cui passa il percorso, non i pendii sovrastanti da cui una valanga può scendere.',
      ),
    ).toBeInTheDocument()
  })

  it('shows attributions of regions, terrain and map', () => {
    const attributions = ['Lawinenwarndienst Tirol (CC BY 4.0)', 'Dati del terreno: © Mapterhorn e fonti indicate']

    render(<AssessmentNotes attributions={attributions} />)

    const items = within(screen.getByRole('list', { name: 'Attribuzioni' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual([
      'Lawinenwarndienst Tirol (CC BY 4.0)',
      'Dati del terreno: © Mapterhorn e fonti indicate',
      'Dati: © contributori OpenStreetMap, SRTM | Stile: © OpenTopoMap (CC-BY-SA)',
    ])
  })
})

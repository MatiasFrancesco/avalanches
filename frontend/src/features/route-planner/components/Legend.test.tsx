import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Legend } from './Legend'

describe('Legend', () => {
  it('shows a sample and label for each attention level', () => {
    render(<Legend />)

    const items = within(screen.getByRole('list', { name: 'Legenda' })).getAllByRole('listitem')
    expect(
      items.map((item) => [item.textContent, item.querySelector('[data-line-style]')?.getAttribute('data-line-style')]),
    ).toEqual([
      ['Critico', 'thick-solid'],
      ['Da valutare', 'medium-long-dash'],
      ['Nessuna corrispondenza', 'thin-solid'],
      ['Dati non disponibili', 'thin-dotted'],
    ])
  })
})

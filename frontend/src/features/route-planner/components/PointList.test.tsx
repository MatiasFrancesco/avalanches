import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PointList } from './PointList'

const POINTS = [
  { latitude: 46.5, longitude: 11.3 },
  { latitude: 46.50072, longitude: 11.30015 },
]

describe('PointList', () => {
  it('lists points with coordinates', () => {
    renderPointList()

    expect(pointItems().map((item) => item.firstChild?.textContent)).toEqual([
      'Punto 1: 46.50000, 11.30000',
      'Punto 2: 46.50072, 11.30015',
    ])
  })

  it('"Sposta al centro della mappa" calls onMoveToCenter with the index', async () => {
    const onMoveToCenter = vi.fn()
    renderPointList({ onMoveToCenter })

    await userEvent.click(within(secondItem()).getByRole('button', { name: 'Sposta al centro della mappa' }))

    expect(onMoveToCenter).toHaveBeenCalledWith(1)
  })

  it('"Rimuovi" calls onRemove', async () => {
    const onRemove = vi.fn()
    renderPointList({ onRemove })

    await userEvent.click(within(secondItem()).getByRole('button', { name: 'Rimuovi' }))

    expect(onRemove).toHaveBeenCalledWith(1)
  })

  it('moves the focus to the route commands when the last point is removed', async () => {
    renderPointList()

    await userEvent.click(within(secondItem()).getByRole('button', { name: 'Rimuovi' }))

    expect(screen.getByRole('button', { name: 'Aggiungi punto al centro' })).toHaveFocus()
  })

  it('route commands call add at center, undo and clear', async () => {
    const commands = { onAddAtCenter: vi.fn(), onUndo: vi.fn(), onClear: vi.fn() }
    renderPointList(commands)
    const group = screen.getByRole('group', { name: 'Comandi del percorso' })

    await userEvent.click(within(group).getByRole('button', { name: 'Aggiungi punto al centro' }))
    await userEvent.click(within(group).getByRole('button', { name: 'Annulla ultimo punto' }))
    await userEvent.click(within(group).getByRole('button', { name: 'Cancella percorso' }))

    expect(commands.onAddAtCenter).toHaveBeenCalledOnce()
    expect(commands.onUndo).toHaveBeenCalledOnce()
    expect(commands.onClear).toHaveBeenCalledOnce()
  })
})

function renderPointList(overrides: Partial<ComponentProps<typeof PointList>> = {}) {
  return render(
    <PointList
      points={POINTS}
      onMoveToCenter={() => {}}
      onRemove={() => {}}
      onAddAtCenter={() => {}}
      onUndo={() => {}}
      onClear={() => {}}
      {...overrides}
    />,
  )
}

function pointItems(): HTMLElement[] {
  return within(screen.getByRole('list', { name: 'Punti del percorso' })).getAllByRole('listitem')
}

function secondItem(): HTMLElement {
  const item = pointItems()[1]
  if (item === undefined) {
    throw new Error('Il secondo punto non è nella lista.')
  }
  return item
}

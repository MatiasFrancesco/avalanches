import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RouteCommands } from './RouteCommands'

describe('RouteCommands', () => {
  it('route commands call add at center, undo and clear', async () => {
    const commands = { onAddAtCenter: vi.fn(), onUndo: vi.fn(), onClear: vi.fn() }
    render(<RouteCommands {...commands} />)
    const group = screen.getByRole('group', { name: 'Comandi del percorso' })

    await userEvent.click(within(group).getByRole('button', { name: 'Aggiungi punto al centro' }))
    await userEvent.click(within(group).getByRole('button', { name: 'Annulla ultimo punto' }))
    await userEvent.click(within(group).getByRole('button', { name: 'Cancella percorso' }))

    expect(commands.onAddAtCenter).toHaveBeenCalledOnce()
    expect(commands.onUndo).toHaveBeenCalledOnce()
    expect(commands.onClear).toHaveBeenCalledOnce()
  })
})

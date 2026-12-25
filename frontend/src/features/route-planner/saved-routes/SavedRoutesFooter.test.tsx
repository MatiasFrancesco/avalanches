import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
// Le finestre si caricano in differita: averle già pronte toglie dai test il tempo del primo caricamento.
import './SavedRoutesDialog'
import './SaveRouteDialog'
import { SavedRoutesFooter } from './SavedRoutesFooter'
import { createSavedRouteStore, savedRouteKey } from './savedRouteStore'

const ORTISEI = { position: { latitude: 46.5752, longitude: 11.6721 }, placeName: 'Ortisei' }
const PUEZ = { position: { latitude: 46.5894, longitude: 11.8203 }, placeName: 'Rifugio Puez' }

describe('SavedRoutesFooter', () => {
  const store = createSavedRouteStore(() => localStorage)

  beforeEach(() => {
    localStorage.clear()
  })

  it('explains why a route with less than two placed waypoints cannot be saved', () => {
    renderFooter({ waypoints: [ORTISEI] })

    expect(screen.getByRole('button', { name: 'Salva' })).toBeDisabled()
    expect(screen.getByText('Servono almeno due tappe per salvare.')).toBeVisible()
  })

  it('"Salva" proposes a name and tells that the route stays on this device', async () => {
    renderFooter()

    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Salva percorso' }))
    expect(dialog.getByRole('textbox', { name: 'Nome del percorso' })).toHaveValue('Ortisei – Rifugio Puez')
    expect(dialog.getByText('Il percorso resta solo su questo dispositivo, in questo browser.')).toBeInTheDocument()
  })

  it('saves the route on the device with the chosen name and confirms it', async () => {
    renderFooter()

    await saveAs('Giro del Puez')

    expect(await screen.findByText('Percorso «Giro del Puez» salvato su questo dispositivo.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [{ name: 'Giro del Puez', waypoints: [ORTISEI, PUEZ] }] })
  })

  it('explains that a name is needed and keeps the dialog open', async () => {
    renderFooter()

    await saveAs(' ')

    const nameField = screen.getByRole('textbox', { name: 'Nome del percorso' })
    expect(nameField).toBeInvalid()
    expect(nameField).toHaveAccessibleDescription(/Scrivi un nome per il percorso\./)
    expect(store.list()).toMatchObject({ routes: [] })
  })

  it('explains that saving failed and keeps the dialog open', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError')
    })
    renderFooter()

    await saveAs('Giro del Puez')

    expect(screen.getByRole('textbox', { name: 'Nome del percorso' })).toHaveAccessibleDescription(
      /Il percorso non è stato salvato: la memoria del dispositivo non è disponibile o è piena\./,
    )
    expect(screen.queryByText(/salvato su questo dispositivo/)).not.toBeInTheDocument()
  })

  it('does not accept a name longer than a saved route can have', async () => {
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
    const nameField = await screen.findByRole('textbox', { name: 'Nome del percorso' })

    await userEvent.clear(nameField)
    await userEvent.click(nameField)
    await userEvent.paste('a'.repeat(81))

    expect(nameField).toHaveValue('a'.repeat(80))
  })

  it('asks before replacing another saved route with the same name', async () => {
    const otherRoute = { name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] }
    store.save(otherRoute)
    renderFooter()

    await saveAs('giro del puez')

    const question = 'Esiste già un percorso «giro del puez». Vuoi sostituirlo?'
    const confirmation = within(await screen.findByRole('alertdialog', { name: question }))
    expect(store.list()).toMatchObject({ routes: [otherRoute] })
    await userEvent.click(confirmation.getByRole('button', { name: 'Sostituisci' }))
    expect(await screen.findByText('Percorso «giro del puez» salvato su questo dispositivo.')).toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [{ name: 'giro del puez', waypoints: [ORTISEI, PUEZ] }] })
  })

  it('asks before replacing an unreadable entry with the same name', async () => {
    localStorage.setItem(savedRouteKey('Giro del Puez'), '{ non è JSON')
    renderFooter()

    await saveAs('Giro del Puez')

    expect(await screen.findByRole('alertdialog', { name: /^Esiste già un percorso/ })).toBeInTheDocument()
  })

  it('proposes the name of the open route and updates it without asking', async () => {
    renderFooter()
    await saveAs('Giro del Puez')

    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
    const nameField = await screen.findByRole('textbox', { name: 'Nome del percorso' })
    expect(nameField).toHaveValue('Giro del Puez')
    await userEvent.type(nameField, '{Enter}')

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('"Annulla" closes the dialog without saving and gives the focus back to "Salva"', async () => {
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
    await screen.findByRole('dialog', { name: 'Salva percorso' })

    await userEvent.click(screen.getByRole('button', { name: 'Annulla' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Salva' })).toHaveFocus()
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [] })
  })

  it('Escape closes the dialog without saving', async () => {
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
    await screen.findByRole('dialog', { name: 'Salva percorso' })

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [] })
  })

  it('"Annulla" on the replacement question goes back to the typed name', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    renderFooter()
    await saveAs('Giro del Puez')

    const confirmation = within(await screen.findByRole('alertdialog'))
    await userEvent.click(confirmation.getByRole('button', { name: 'Annulla' }))

    expect(screen.getByRole('textbox', { name: 'Nome del percorso' })).toHaveValue('Giro del Puez')
    expect(store.list()).toMatchObject({ routes: [{ waypoints: [PUEZ, ORTISEI] }] })
  })

  it('Escape on the replacement question is the same as "Annulla"', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    renderFooter()
    await saveAs('Giro del Puez')
    await screen.findByRole('alertdialog')

    await userEvent.keyboard('{Escape}')

    expect(screen.getByRole('textbox', { name: 'Nome del percorso' })).toHaveValue('Giro del Puez')
  })

  it('"Percorsi salvati" lists each route with its waypoints and saving date', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [ORTISEI, PUEZ, ORTISEI] })
    renderFooter({ waypoints: [] })

    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    const dialog = within(await screen.findByRole('dialog', { name: 'Percorsi salvati' }))
    const route = dialog.getByRole('listitem')
    expect(route).toHaveTextContent('Giro del Puez')
    expect(route).toHaveTextContent('3 tappe · salvato il 20 dicembre 2026')
  })

  it('tells that there are no saved routes yet', async () => {
    renderFooter()

    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    expect(await screen.findByText('Non hai ancora percorsi salvati su questo dispositivo.')).toBeInTheDocument()
  })

  it('tells that the saved routes are not accessible instead of showing an empty list', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Access denied', 'SecurityError')
    })
    localStorage.setItem(savedRouteKey('Giro del Puez'), '{}')
    renderFooter()

    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    expect(await screen.findByText('I percorsi salvati non sono accessibili in questo browser.')).toBeInTheDocument()
    expect(screen.queryByText(/^Non hai ancora percorsi salvati/)).not.toBeInTheDocument()
  })

  it('deletes a saved route only after a confirmation', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [ORTISEI, PUEZ] })
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Elimina Giro del Puez' }))
    const question = 'Vuoi eliminare «Giro del Puez»? Non si può annullare.'
    const confirmation = within(await screen.findByRole('alertdialog', { name: question }))
    expect(store.list()).toMatchObject({ routes: [{ name: 'Giro del Puez' }] })
    await userEvent.click(confirmation.getByRole('button', { name: 'Elimina' }))

    expect(await screen.findByText('Non hai ancora percorsi salvati su questo dispositivo.')).toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [] })
  })

  it('lists an unreadable route next to the others and lets it be deleted', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [ORTISEI, PUEZ] })
    localStorage.setItem(savedRouteKey('Rovinato'), '{ non è JSON')
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    expect(await screen.findByText('Un percorso salvato non è più leggibile.')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Elimina rovinato' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Elimina' }))

    expect(await screen.findByRole('button', { name: 'Elimina Giro del Puez' })).toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [{ name: 'Giro del Puez' }], unreadableKeys: [] })
  })

  it('opens a saved route and closes the dialog', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    const onOpen = vi.fn()
    renderFooter({ waypoints: [], onOpen })
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Apri Giro del Puez' }))

    expect(onOpen).toHaveBeenCalledExactlyOnceWith([PUEZ, ORTISEI])
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('asks before replacing a route that has unsaved changes', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    const onOpen = vi.fn()
    renderFooter({ waypoints: [ORTISEI], onOpen })
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Apri Giro del Puez' }))

    const question = 'Il percorso attuale ha modifiche non salvate. Vuoi sostituirlo?'
    const confirmation = within(await screen.findByRole('alertdialog', { name: question }))
    expect(onOpen).not.toHaveBeenCalled()
    await userEvent.click(confirmation.getByRole('button', { name: 'Sostituisci' }))
    expect(onOpen).toHaveBeenCalledExactlyOnceWith([PUEZ, ORTISEI])
  })

  it('"Chiudi" closes the list and gives the focus back to "Percorsi salvati"', async () => {
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))
    await screen.findByRole('dialog', { name: 'Percorsi salvati' })

    await userEvent.click(screen.getByRole('button', { name: 'Chiudi' }))

    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Percorsi salvati' })).toHaveFocus()
    })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('Escape goes back from a question to the list, then closes the list', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    renderFooter()
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Elimina Giro del Puez' }))
    await screen.findByRole('alertdialog')

    await userEvent.keyboard('{Escape}')
    expect(await screen.findByRole('dialog', { name: 'Percorsi salvati' })).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(store.list()).toMatchObject({ routes: [{ name: 'Giro del Puez' }] })
  })

  it('Escape on the unsaved changes question goes back to the list without opening', async () => {
    store.save({ name: 'Giro del Puez', savedAt: '2026-12-20T08:00:00.000Z', waypoints: [PUEZ, ORTISEI] })
    const onOpen = vi.fn()
    renderFooter({ onOpen })
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Apri Giro del Puez' }))
    await screen.findByRole('alertdialog')

    await userEvent.keyboard('{Escape}')

    expect(await screen.findByRole('dialog', { name: 'Percorsi salvati' })).toBeInTheDocument()
    expect(onOpen).not.toHaveBeenCalled()
  })

  it('proposes a new name after the open route is deleted', async () => {
    renderFooter()
    await saveAs('Giro del Puez')
    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Elimina Giro del Puez' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Elimina' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Chiudi' }))

    await userEvent.click(await screen.findByRole('button', { name: 'Salva' }))

    expect(await screen.findByRole('textbox', { name: 'Nome del percorso' })).toHaveValue('Ortisei – Rifugio Puez')
  })

  function renderFooter(overrides: Partial<ComponentProps<typeof SavedRoutesFooter>> = {}) {
    return render(<SavedRoutesFooter waypoints={[ORTISEI, PUEZ]} store={store} onOpen={() => {}} {...overrides} />)
  }
})

async function saveAs(name: string) {
  await userEvent.click(screen.getByRole('button', { name: 'Salva' }))
  const dialog = within(await screen.findByRole('dialog', { name: 'Salva percorso' }))
  const nameField = dialog.getByRole('textbox', { name: 'Nome del percorso' })
  await userEvent.clear(nameField)
  await userEvent.type(nameField, `${name}{Enter}`)
}

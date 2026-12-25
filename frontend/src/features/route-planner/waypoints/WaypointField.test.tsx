import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ComponentProps } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { FindPlaces } from './usePlaceSearch'
import { WaypointField } from './WaypointField'

const ORTISEI = {
  name: 'Ortisei',
  detail: 'Bolzano, Italia',
  position: { latitude: 46.5752, longitude: 11.6721 },
}
const EMPTY_WAYPOINT = { id: 0, position: null, placeName: null }

describe('WaypointField', () => {
  it('lists the places found for the typed text, each with its name and detail', async () => {
    renderWaypointField()

    await userEvent.type(field(), 'Orti')

    const options = await screen.findAllByRole('option')
    expect(options).toHaveLength(1)
    expect(options[0]).toHaveAccessibleName('Ortisei Bolzano, Italia')
  })

  it('places the waypoint on the chosen place, with its name', async () => {
    const onPlace = vi.fn()
    renderWaypointField({ onPlace })

    await userEvent.type(field(), 'Orti')
    await userEvent.click(await screen.findByRole('option', { name: /^Ortisei/ }))

    expect(onPlace).toHaveBeenCalledExactlyOnceWith({ position: ORTISEI.position, placeName: 'Ortisei' })
  })

  it('places the waypoint on the typed coordinates when Enter is pressed', async () => {
    const onPlace = vi.fn()
    renderWaypointField({ onPlace })

    await userEvent.type(field(), '46.61, 11.70{Enter}')

    expect(onPlace).toHaveBeenCalledExactlyOnceWith({
      position: { latitude: 46.61, longitude: 11.7 },
      placeName: null,
    })
  })

  it('shows the label of the waypoint again after confirming coordinates', async () => {
    renderWaypointField({ onPlace: () => {} })

    await userEvent.type(field(), '46.61, 11.70{Enter}')

    expect(field()).toHaveValue('')
  })

  it('explains on Enter that the coordinates are out of range', async () => {
    renderWaypointField()

    await userEvent.type(field(), '95, 11{Enter}')

    expect(field()).toBeInvalid()
    expect(field()).toHaveAccessibleDescription(
      'Coordinate non valide: la latitudine va da -90 a 90, la longitudine da -180 a 180.',
    )
  })

  it('explains on Enter that the text is too short', async () => {
    renderWaypointField()

    await userEvent.type(field(), 'Or{Enter}')

    expect(field()).toBeInvalid()
    expect(field()).toHaveAccessibleDescription('Scrivi almeno 3 caratteri.')
  })

  it('explains that no place was found', async () => {
    renderWaypointField({ findPlaces: vi.fn<FindPlaces>().mockResolvedValue({ kind: 'found', places: [] }) })

    await userEvent.type(field(), 'Xyzzy')

    await waitFor(() => {
      expect(field()).toBeInvalid()
    })
    expect(field()).toHaveAccessibleDescription('Nessun luogo trovato. Controlla il testo o usa le coordinate.')
  })

  it('explains that the search is unavailable and suggests the alternatives', async () => {
    renderWaypointField({ findPlaces: vi.fn<FindPlaces>().mockResolvedValue({ kind: 'unavailable' }) })

    await userEvent.type(field(), 'Ortisei')

    await waitFor(() => {
      expect(field()).toBeInvalid()
    })
    expect(field()).toHaveAccessibleDescription(
      'La ricerca dei luoghi non è disponibile. Usa le coordinate o la mappa.',
    )
  })

  it('asks to choose a place when Enter is pressed without choosing one', async () => {
    const onPlace = vi.fn()
    renderWaypointField({ onPlace })

    await userEvent.type(field(), 'Orti')
    await screen.findByRole('option', { name: /^Ortisei/ })
    await userEvent.keyboard('{Enter}')

    expect(field()).toBeInvalid()
    expect(field()).toHaveAccessibleDescription("Scegli un luogo dall'elenco.")
    expect(onPlace).not.toHaveBeenCalled()
  })

  it('keeps the places listed when Enter is pressed without choosing one', async () => {
    renderWaypointField()

    await userEvent.type(field(), 'Orti')
    await screen.findByRole('option', { name: /^Ortisei/ })
    await userEvent.keyboard('{Enter}')

    expect(screen.getByRole('option', { name: /^Ortisei/ })).toBeInTheDocument()
  })

  it('restores the label of the waypoint when the field is left without confirming', async () => {
    renderWaypointField({ waypoint: { id: 0, position: ORTISEI.position, placeName: 'Ortisei' } })

    await userEvent.type(field(), ' alta')
    await userEvent.tab()

    expect(field()).toHaveValue('Ortisei')
  })

  it('restores the label of the waypoint when Escape is pressed', async () => {
    renderWaypointField({ waypoint: { id: 0, position: ORTISEI.position, placeName: 'Ortisei' } })

    await userEvent.type(field(), ' alta{Escape}')

    expect(field()).toHaveValue('Ortisei')
  })

  it('tells that the search is in progress', async () => {
    renderWaypointField({ findPlaces: () => new Promise(() => {}) })

    await userEvent.type(field(), 'Orti')

    expect(screen.getByText('Ricerca in corso…')).toBeInTheDocument()
  })

  it('does not accept more characters than a search allows', async () => {
    renderWaypointField({ findPlaces: () => new Promise(() => {}) })

    await userEvent.click(field())
    await userEvent.paste('a'.repeat(201))

    expect(field()).toHaveValue('a'.repeat(200))
  })

  it('shows the label of the waypoint again after the choice', async () => {
    renderWaypointField({ onPlace: () => {} })

    await userEvent.type(field(), 'Orti')
    await userEvent.click(await screen.findByRole('option', { name: /^Ortisei/ }))

    expect(field()).toHaveValue('')
  })
})

function field() {
  return screen.getByRole('combobox', { name: 'Tappa 1' })
}

function renderWaypointField(overrides: Partial<ComponentProps<typeof WaypointField>> = {}) {
  return render(<WaypointField {...fieldProps()} {...overrides} />)
}

function fieldProps(): ComponentProps<typeof WaypointField> {
  return {
    waypoint: EMPTY_WAYPOINT,
    number: 1,
    findPlaces: vi.fn<FindPlaces>().mockResolvedValue({ kind: 'found', places: [ORTISEI] }),
    onPlace: () => {},
    onMoveToCenter: () => {},
    onRemove: () => {},
  }
}

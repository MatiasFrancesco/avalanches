import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useLocale } from 'react-aria-components'
import { afterEach, describe, expect, it, vi } from 'vitest'
import '../features/route-planner/saved-routes/SavedRoutesDialog'
import { createSavedRouteStore } from '../features/route-planner/saved-routes/savedRouteStore'
import { SystemStatus } from '../features/system-status/SystemStatus'
import { App } from './App'

// Spia: il componente resta quello vero, tranne nei test che lo sostituiscono.
vi.mock('../features/system-status/SystemStatus', { spy: true })

const APP_APIS = {
  loadStatus: () => Promise.resolve({ kind: 'operational' } as const),
  loadOutingDates: () =>
    Promise.resolve({ proposedDate: '2026-12-22', dates: [{ date: '2026-12-22', bulletin: null }] }),
  assessRoute: vi.fn(),
  findPlaces: vi.fn(),
  savedRouteStore: createSavedRouteStore(() => localStorage),
}

describe('App', () => {
  // `restoreMocks` non tocca le spie dei moduli: `mockReset` rimette il componente vero.
  afterEach(() => {
    vi.mocked(SystemStatus).mockReset()
  })

  it('mostra i percorsi salvati nella memoria ricevuta', async () => {
    render(<App {...APP_APIS} />)

    await userEvent.click(screen.getByRole('button', { name: 'Percorsi salvati' }))

    expect(await screen.findByText('Non hai ancora percorsi salvati su questo dispositivo.')).toBeInTheDocument()
  })

  it("mostra un'intestazione con il titolo Valanghe", async () => {
    render(<App {...APP_APIS} />)

    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('heading', { level: 1, name: 'Valanghe' })).toBeInTheDocument()
  })

  it('shows the service status in the banner', async () => {
    render(<App {...APP_APIS} />)

    expect(await within(screen.getByRole('banner')).findByText('Servizio operativo')).toBeInTheDocument()
  })

  it('mostra il disclaimer fuori dalla regione di stato', async () => {
    render(<App {...APP_APIS} />)

    const disclaimer = await screen.findByText(/Progetto dimostrativo/)
    expect(disclaimer).toBeVisible()
    expect(screen.getByRole('status')).not.toContainElement(disclaimer)
  })

  it('gives its components the Italian locale even when the browser uses another language', () => {
    vi.spyOn(navigator, 'language', 'get').mockReturnValue('en-US')
    vi.mocked(SystemStatus).mockImplementation(function LocaleProbe() {
      return <p>{useLocale().locale}</p>
    })

    render(<App {...APP_APIS} />)

    expect(screen.getByText('it-IT')).toBeInTheDocument()
  })

  it('searches the typed place', async () => {
    const findPlaces = vi.fn().mockResolvedValue({ kind: 'found', places: [] })
    render(<App {...APP_APIS} findPlaces={findPlaces} />)

    await userEvent.type(screen.getByRole('combobox', { name: 'Tappa 1' }), 'Ortisei')

    await waitFor(() => {
      expect(findPlaces).toHaveBeenCalledWith('Ortisei', expect.any(AbortSignal))
    })
  })

  it('renders the route planner with service status and disclaimer', async () => {
    render(<App {...APP_APIS} />)

    const main = screen.getByRole('main')
    expect(await within(main).findByRole('radiogroup', { name: "Data dell'uscita" })).toBeInTheDocument()
    expect(within(main).getByRole('region', { name: 'Valutazione del percorso' })).toBeInTheDocument()
    expect(within(main).getByText(/Progetto dimostrativo/)).toBeVisible()
  })
})

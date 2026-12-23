import { render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'

const APP_APIS = {
  loadStatus: () => Promise.resolve({ kind: 'operational' } as const),
  loadOutingDates: () =>
    Promise.resolve({ proposedDate: '2026-12-22', dates: [{ date: '2026-12-22', bulletin: null }] }),
  assessRoute: vi.fn(),
}

describe('App', () => {
  it("mostra un'intestazione con il titolo Valanghe", async () => {
    render(<App {...APP_APIS} />)

    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('heading', { level: 1, name: 'Valanghe' })).toBeInTheDocument()
  })

  it('mostra lo stato del servizio nel contenuto principale', async () => {
    render(<App {...APP_APIS} />)

    const status = within(screen.getByRole('main')).getByRole('status')
    expect(await within(status).findByText('Servizio operativo')).toBeInTheDocument()
  })

  it('mostra il disclaimer fuori dalla regione di stato', async () => {
    render(<App {...APP_APIS} />)

    const disclaimer = await screen.findByText(/Progetto dimostrativo/)
    expect(disclaimer).toBeVisible()
    expect(screen.getByRole('status')).not.toContainElement(disclaimer)
  })

  it('renders the route planner with service status and disclaimer', async () => {
    render(<App {...APP_APIS} />)

    const main = screen.getByRole('main')
    expect(await within(main).findByRole('radiogroup', { name: "Data dell'uscita" })).toBeInTheDocument()
    expect(within(main).getByRole('region', { name: 'Valutazione del percorso' })).toBeInTheDocument()
    expect(within(main).getByRole('status')).toBeInTheDocument()
    expect(within(main).getByText(/Progetto dimostrativo/)).toBeVisible()
  })
})

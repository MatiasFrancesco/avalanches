import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { App } from './App'

describe('App', () => {
  it("mostra un'intestazione con il titolo Valanghe", async () => {
    render(<App loadStatus={() => Promise.resolve({ kind: 'operational' })} />)

    const banner = screen.getByRole('banner')
    expect(within(banner).getByRole('heading', { level: 1, name: 'Valanghe' })).toBeInTheDocument()
  })

  it('mostra lo stato del servizio nel contenuto principale', async () => {
    render(<App loadStatus={() => Promise.resolve({ kind: 'operational' })} />)

    const status = within(screen.getByRole('main')).getByRole('status')
    expect(await within(status).findByText('Servizio operativo')).toBeInTheDocument()
  })

  it('mostra il disclaimer fuori dalla regione di stato', async () => {
    render(<App loadStatus={() => Promise.resolve({ kind: 'operational' })} />)

    const disclaimer = await screen.findByText(/Progetto dimostrativo/)
    expect(disclaimer).toBeVisible()
    expect(screen.getByRole('status')).not.toContainElement(disclaimer)
  })
})

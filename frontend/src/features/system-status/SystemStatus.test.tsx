import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { SystemStatusView } from './api/fetchSystemStatus'
import { SystemStatus } from './SystemStatus'

describe('SystemStatus', () => {
  it('mostra la verifica in corso e poi il servizio operativo', async () => {
    let resolveStatus: (view: SystemStatusView) => void = () => {}
    const loadStatus = () =>
      new Promise<SystemStatusView>((resolve) => {
        resolveStatus = resolve
      })

    render(<SystemStatus loadStatus={loadStatus} />)
    expect(screen.getByRole('status')).toHaveTextContent('Verifica dello stato del servizio in corso…')

    resolveStatus({ kind: 'operational' })
    expect(await screen.findByText('Servizio operativo')).toBeInTheDocument()
  })

  it('mostra il servizio con problemi con una riga per componente coinvolto', async () => {
    render(<SystemStatus loadStatus={() => Promise.resolve({ kind: 'impaired', affectedComponents: ['database'] })} />)

    expect(await screen.findByText('Servizio con problemi')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Database non raggiungibile')
  })

  it('mostra il servizio non disponibile e invita a riprovare', async () => {
    render(<SystemStatus loadStatus={() => Promise.resolve({ kind: 'unavailable' })} />)

    expect(await screen.findByText('Servizio non disponibile al momento')).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Riprova più tardi.')
  })
})

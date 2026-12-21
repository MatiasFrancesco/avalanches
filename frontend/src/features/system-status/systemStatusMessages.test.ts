import { describe, expect, it } from 'vitest'
import { describeSystemStatus } from './systemStatusMessages'

describe('describeSystemStatus', () => {
  it('descrive la verifica in corso', () => {
    expect(describeSystemStatus({ kind: 'checking' })).toEqual({
      headline: 'Verifica dello stato del servizio in corso…',
      details: [],
    })
  })

  it('descrive il servizio operativo', () => {
    expect(describeSystemStatus({ kind: 'operational' })).toEqual({
      headline: 'Servizio operativo',
      details: [],
    })
  })

  it('descrive il servizio con problemi, con una riga per il database', () => {
    expect(describeSystemStatus({ kind: 'impaired', affectedComponents: ['database'] })).toEqual({
      headline: 'Servizio con problemi',
      details: ['Database non raggiungibile'],
    })
  })

  it('mostra così come arriva il nome di un componente sconosciuto', () => {
    expect(describeSystemStatus({ kind: 'impaired', affectedComponents: ['search-index'] })).toEqual({
      headline: 'Servizio con problemi',
      details: ['search-index non raggiungibile'],
    })
  })

  it('descrive il servizio non disponibile e invita a riprovare', () => {
    expect(describeSystemStatus({ kind: 'unavailable' })).toEqual({
      headline: 'Servizio non disponibile al momento',
      details: ['Riprova più tardi.'],
    })
  })
})

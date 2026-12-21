import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Disclaimer } from './Disclaimer'

const DISCLAIMER_TEXT =
  'Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. ' +
  'Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.'

describe('Disclaimer', () => {
  it('mostra il disclaimer del contratto UI', () => {
    render(<Disclaimer />)

    expect(screen.getByText(DISCLAIMER_TEXT)).toBeVisible()
  })
})

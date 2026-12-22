import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { OutingDate } from '../api/types'
import { OutingDatePicker } from './OutingDatePicker'

const TODAY = '2026-12-22'
const TOMORROW = '2026-12-23'

const BULLETIN = {
  sourceName: 'Euregio',
  sourceUrl: 'https://avalanche.report/bulletin/2026-12-22',
  license: 'CC BY 4.0',
  publishedAt: '2026-12-21T16:00:00+00:00',
  validFrom: '2026-12-21T16:00:00+00:00',
  validUntil: '2026-12-22T16:00:00+00:00',
  isExpired: false,
}

const DATES: OutingDate[] = [
  { date: TODAY, bulletin: BULLETIN },
  { date: TOMORROW, bulletin: null },
]

describe('OutingDatePicker', () => {
  it('renders a radiogroup named "Data dell\'uscita" with today and tomorrow', () => {
    render(<OutingDatePicker dates={DATES} selectedDate={TODAY} onChange={() => {}} />)

    const group = screen.getByRole('radiogroup', { name: "Data dell'uscita" })
    expect(within(group).getByRole('radio', { name: /^Oggi, 22 dicembre/ })).toBeInTheDocument()
    expect(within(group).getByRole('radio', { name: /^Domani, 23 dicembre/ })).toBeInTheDocument()
  })

  it('selects the proposed date', () => {
    render(<OutingDatePicker dates={DATES} selectedDate={TOMORROW} onChange={() => {}} />)

    expect(screen.getByRole('radio', { name: /^Domani/ })).toBeChecked()
    expect(screen.getByRole('radio', { name: /^Oggi/ })).not.toBeChecked()
  })

  it('shows "Bollettino non ancora disponibile" for a date without bulletin', () => {
    render(<OutingDatePicker dates={DATES} selectedDate={TODAY} onChange={() => {}} />)

    expect(screen.getByRole('radio', { name: 'Domani, 23 dicembre Bollettino non ancora disponibile' })).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Oggi, 22 dicembre' })).toBeInTheDocument()
  })

  it('calls onChange on selection', async () => {
    const onChange = vi.fn()
    render(<OutingDatePicker dates={DATES} selectedDate={TODAY} onChange={onChange} />)

    await userEvent.click(screen.getByRole('radio', { name: /^Domani/ }))

    expect(onChange).toHaveBeenCalledWith(TOMORROW)
  })
})

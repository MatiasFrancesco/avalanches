import type { OutingDate } from '../api/types'

type OutingDatePickerProps = {
  dates: readonly OutingDate[]
  selectedDate: string
  onChange: (date: string) => void
}

// Le date arrivano in ordine: oggi e domani (FR-005).
const DAY_NAMES = ['Oggi', 'Domani']
const BULLETIN_NOT_YET_AVAILABLE = 'Bollettino non ancora disponibile'

const DAY_MONTH_FORMAT = new Intl.DateTimeFormat('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export function OutingDatePicker({ dates, selectedDate, onChange }: OutingDatePickerProps) {
  return (
    <fieldset role="radiogroup">
      <legend>Data dell&apos;uscita</legend>
      {dates.map((option, position) => (
        <label key={option.date}>
          <input
            type="radio"
            name="outing-date"
            value={option.date}
            checked={option.date === selectedDate}
            onChange={() => {
              onChange(option.date)
            }}
          />
          {`${DAY_NAMES[position] ?? ''}, ${DAY_MONTH_FORMAT.format(new Date(option.date))}`}
          {option.bulletin === null && ` ${BULLETIN_NOT_YET_AVAILABLE}`}
        </label>
      ))}
    </fieldset>
  )
}

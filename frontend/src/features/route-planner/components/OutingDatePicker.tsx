import { Label } from '@heroui/react/label'
import { Radio } from '@heroui/react/radio'
import { RadioGroup } from '@heroui/react/radio-group'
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
    <RadioGroup name="outing-date" value={selectedDate} onChange={onChange}>
      <Label>Data dell&apos;uscita</Label>
      {dates.map((option, position) => (
        <Radio key={option.date} value={option.date}>
          <Radio.Content>
            <Radio.Control>
              <Radio.Indicator />
            </Radio.Control>
            {`${DAY_NAMES[position] ?? ''}, ${DAY_MONTH_FORMAT.format(new Date(option.date))}`}
            {option.bulletin === null && ` ${BULLETIN_NOT_YET_AVAILABLE}`}
          </Radio.Content>
        </Radio>
      ))}
    </RadioGroup>
  )
}

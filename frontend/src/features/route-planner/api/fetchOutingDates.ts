import type { OutingDates } from './types'

const OUTING_DATES_ENDPOINT = '/api/outing-dates'

export class OutingDatesUnavailableError extends Error {}

export async function fetchOutingDates(): Promise<OutingDates> {
  let body: unknown
  try {
    const response = await fetch(OUTING_DATES_ENDPOINT)
    body = await response.json()
  } catch (error) {
    throw new OutingDatesUnavailableError("Date dell'uscita non disponibili.", { cause: error })
  }
  if (!isOutingDates(body)) {
    throw new OutingDatesUnavailableError("Risposta delle date dell'uscita non valida.")
  }
  return body
}

function isOutingDates(value: unknown): value is OutingDates {
  return (
    typeof value === 'object' &&
    value !== null &&
    'proposedDate' in value &&
    typeof value.proposedDate === 'string' &&
    'dates' in value &&
    Array.isArray(value.dates)
  )
}

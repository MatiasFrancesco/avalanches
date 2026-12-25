import type { GeoPoint } from '../api/types'

export type WaypointText =
  | { kind: 'coordinates'; position: GeoPoint }
  | { kind: 'outOfRange' }
  | { kind: 'tooShort' }
  | { kind: 'placeText'; text: string }

const MIN_PLACE_TEXT_LENGTH = 3
const SINGLE_DECIMAL_NUMBER = /^-?\d+,\d+$/
const DECIMAL_POINT_PAIR = /^(-?\d+(?:\.\d+)?)\s*[\s,;]\s*(-?\d+(?:\.\d+)?)$/
const DECIMAL_COMMA_PAIR = /^(-?\d+,\d+)\s*[\s;]\s*(-?\d+,\d+)$/
const MAX_LATITUDE = 90
const MAX_LONGITUDE = 180

export function parseWaypointText(rawText: string): WaypointText {
  const text = rawText.trim()
  if (text.length < MIN_PLACE_TEXT_LENGTH) {
    return { kind: 'tooShort' }
  }
  const position = parseNumberPair(text)
  if (position === null) {
    return { kind: 'placeText', text }
  }
  return isOnEarth(position) ? { kind: 'coordinates', position } : { kind: 'outOfRange' }
}

function parseNumberPair(text: string): GeoPoint | null {
  if (SINGLE_DECIMAL_NUMBER.test(text)) {
    return null
  }
  const [, latitude, longitude] = DECIMAL_POINT_PAIR.exec(text) ?? DECIMAL_COMMA_PAIR.exec(text) ?? []
  if (latitude === undefined || longitude === undefined) {
    return null
  }
  return { latitude: toNumber(latitude), longitude: toNumber(longitude) }
}

function toNumber(text: string): number {
  return Number(text.replace(',', '.'))
}

export function isOnEarth({ latitude, longitude }: GeoPoint): boolean {
  return Math.abs(latitude) <= MAX_LATITUDE && Math.abs(longitude) <= MAX_LONGITUDE
}

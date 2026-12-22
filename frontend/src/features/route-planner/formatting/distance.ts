const METERS_PER_KILOMETER = 1000

const KILOMETERS_FORMAT = new Intl.NumberFormat('it-IT', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})

export function formatKilometers(meters: number): string {
  return KILOMETERS_FORMAT.format(meters / METERS_PER_KILOMETER)
}

export function formatDistanceKm(meters: number): string {
  return `km ${formatKilometers(meters)}`
}

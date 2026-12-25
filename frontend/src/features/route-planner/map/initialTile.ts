import type { GeoPoint } from '../api/types'
import { TILE_URL } from './mapTiles.ts'

const SUBDOMAINS = ['a', 'b', 'c']

// Senza Leaflet: serve prima che il suo codice arrivi. Proiezione di Mercatore e sottodominio sono gli stessi.
export function tileUrlAt({ latitude, longitude }: GeoPoint, zoom: number): string {
  const tilesPerSide = 2 ** zoom
  const latitudeInRadians = (latitude * Math.PI) / 180
  const x = Math.floor(((longitude + 180) / 360) * tilesPerSide)
  const y = Math.floor(((1 - Math.asinh(Math.tan(latitudeInRadians)) / Math.PI) / 2) * tilesPerSide)
  const subdomain = SUBDOMAINS[(x + y) % SUBDOMAINS.length] ?? ''
  return TILE_URL.replace('{s}', subdomain)
    .replace('{z}', String(zoom))
    .replace('{x}', String(x))
    .replace('{y}', String(y))
}

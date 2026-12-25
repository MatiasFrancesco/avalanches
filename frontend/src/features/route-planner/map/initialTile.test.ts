import { expect, it } from 'vitest'
import { tileUrlAt } from './initialTile'

it('tileUrlAt is the address Leaflet uses for the tile that contains the point', () => {
  expect(tileUrlAt({ latitude: 46.5, longitude: 11.35 }, 9)).toBe('https://a.tile.opentopomap.org/9/272/181.png')
})

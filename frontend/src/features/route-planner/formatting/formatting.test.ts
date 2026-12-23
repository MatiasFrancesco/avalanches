import { describe, expect, it } from 'vitest'
import { formatAspects } from './aspects'
import { formatDangerLevel } from './dangerLevel'
import { formatDayPeriod } from './dayPeriod'
import { formatDistanceKm } from './distance'
import { formatElevationBand } from './elevationBand'
import { formatEquipmentItem } from './equipmentItem'
import { formatLevel } from './level'
import { formatProblemType } from './problemType'
import { formatUnavailability } from './unavailability'

describe('formatEquipmentItem', () => {
  it('names every item in Italian', () => {
    expect(
      (['avalancheTransceiver', 'shovel', 'probe', 'airbagPack', 'helmet', 'headlamp'] as const).map(formatEquipmentItem),
    ).toEqual(['ARTVA', 'Pala', 'Sonda', 'Zaino airbag', 'Casco', 'Lampada frontale'])
  })
})

describe('formatDangerLevel', () => {
  it('shows number and label separated by a dash', () => {
    expect(formatDangerLevel({ value: 3, label: 'marcato' })).toBe('3 – marcato')
  })
})

describe('formatAspects', () => {
  it('lists aspects with Italian labels', () => {
    expect(formatAspects(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'])).toBe('N, NE, E, SE, S, SO, O, NO')
  })
})

describe('formatElevationBand', () => {
  it('describes a band with only a lower bound', () => {
    expect(formatElevationBand({ lower: 2200, upper: null })).toBe('sopra i 2200 m')
  })

  it('describes a band with only an upper bound', () => {
    expect(formatElevationBand({ lower: null, upper: 1800 })).toBe('sotto i 1800 m')
  })

  it('describes a band between two elevations', () => {
    expect(formatElevationBand({ lower: 1800, upper: 2400 })).toBe('tra 1800 e 2400 m')
  })

  it('describes a band above the treeline', () => {
    expect(formatElevationBand({ lower: 'treeline', upper: null })).toBe('sopra il limite del bosco')
  })

  it('describes a band without bounds as all elevations', () => {
    expect(formatElevationBand({ lower: null, upper: null })).toBe('a tutte le quote')
  })

  it('describes a band between the treeline and an elevation', () => {
    expect(formatElevationBand({ lower: 'treeline', upper: 2600 })).toBe('tra il limite del bosco e i 2600 m')
  })
})

describe('formatProblemType', () => {
  it('names the wind slab problem', () => {
    expect(formatProblemType('windSlab')).toBe('Neve ventata')
  })

  it('names the new snow problem', () => {
    expect(formatProblemType('newSnow')).toBe('Neve fresca')
  })

  it('names the persistent weak layers problem', () => {
    expect(formatProblemType('persistentWeakLayers')).toBe('Strati deboli persistenti')
  })

  it('names the wet snow problem', () => {
    expect(formatProblemType('wetSnow')).toBe('Neve bagnata')
  })

  it('names the gliding snow problem', () => {
    expect(formatProblemType('glidingSnow')).toBe('Valanghe di slittamento')
  })
})

describe('formatDistanceKm', () => {
  it('shows meters as kilometers with one decimal and a comma', () => {
    expect(formatDistanceKm(1234)).toBe('km 1,2')
  })
})

describe('formatUnavailability', () => {
  it('explains a missing bulletin', () => {
    expect(formatUnavailability('noValidBulletin')).toBe('Bollettino non disponibile per questa data.')
  })

  it('explains a region not covered by the source', () => {
    expect(formatUnavailability('regionNotCovered')).toBe('Zona non coperta dalla fonte dei bollettini.')
  })

  it('explains a bulletin without a danger rating for the zone', () => {
    expect(formatUnavailability('noRating')).toBe('Il bollettino non dà un grado di pericolo per questa zona.')
  })

  it('explains missing terrain data', () => {
    expect(formatUnavailability('terrainMissing')).toBe('Dati del terreno non disponibili.')
  })
})

describe('formatLevel', () => {
  it('labels the critical level', () => {
    expect(formatLevel('critical')).toBe('Critico')
  })

  it('labels the level to evaluate', () => {
    expect(formatLevel('toEvaluate')).toBe('Da valutare')
  })

  it('labels the level without a match', () => {
    expect(formatLevel('noMatch')).toBe('Nessuna corrispondenza')
  })

  it('labels the level without data', () => {
    expect(formatLevel('dataUnavailable')).toBe('Dati non disponibili')
  })
})

describe('formatDayPeriod', () => {
  it('names the morning', () => {
    expect(formatDayPeriod('earlier')).toBe('in mattinata')
  })
})

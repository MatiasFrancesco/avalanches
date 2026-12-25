// Tipi del contratto OpenAPI (specs/002-route-avalanche-risk/contracts/openapi.yaml).

export type BulletinInfo = {
  sourceName: string
  sourceUrl: string
  license: string
  publishedAt: string
  validFrom: string
  validUntil: string
  isExpired: boolean
}

export type OutingDate = {
  date: string
  bulletin: BulletinInfo | null
}

export type OutingDates = {
  proposedDate: string
  dates: OutingDate[]
}

export type Aspect = 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'

export type AttentionLevel = 'critical' | 'toEvaluate' | 'noMatch' | 'dataUnavailable'

export type UnavailabilityReason = 'noValidBulletin' | 'regionNotCovered' | 'noRating' | 'terrainMissing'

export type AvalancheProblemType = 'newSnow' | 'windSlab' | 'persistentWeakLayers' | 'wetSnow' | 'glidingSnow'

export type ElevationBound = number | 'treeline' | null

export type ElevationBand = {
  lower: ElevationBound
  upper: ElevationBound
}

export type DangerLevel = {
  value: number
  label: string
}

export type GeoPoint = {
  latitude: number
  longitude: number
}

// Tipo del contratto della ricerca (specs/003-path-builder-layout/contracts/openapi.yaml).
export type Place = {
  name: string
  detail: string
  position: GeoPoint
}

export type DayPeriod = 'allDay' | 'earlier' | 'later'

export type AvalancheProblem = {
  type: AvalancheProblemType
  aspects: Aspect[]
  elevation: ElevationBand
  period: DayPeriod
}

export type Terrain = {
  elevationMeters: number
  slopeDegrees: number
  aspect: Aspect | null
}

export type SegmentAssessment = {
  index: number
  start: GeoPoint
  end: GeoPoint
  distanceFromStartMeters: number
  lengthMeters: number
  level: AttentionLevel
  regionId: string | null
  regionName: string | null
  terrain: Terrain | null
  dangerLevel: DangerLevel | null
  dangerLevelPeriod: DayPeriod | null
  matchedProblems: AvalancheProblem[]
  dangerVariesDuringDay: boolean
  usesTreelineEstimate: boolean
  isDiffuseHighDanger: boolean
  unavailabilityReason: UnavailabilityReason | null
}

export type RouteAssessmentRequest = {
  outingDate: string
  points: GeoPoint[]
}

export type RouteSummary = {
  lengthMeters: number
  ascentMeters: number
  maxElevationMeters: number | null
  highestDangerLevel: DangerLevel | null
  countsByLevel: Record<AttentionLevel, number>
}

export type EquipmentItem = 'avalancheTransceiver' | 'shovel' | 'probe' | 'airbagPack' | 'helmet' | 'headlamp'

export type Equipment = {
  mandatory: EquipmentItem[]
  suggestions: { item: EquipmentItem; motivatedBy: AvalancheProblemType[] }[]
  advice: { text: string; motivatedBy: AvalancheProblemType }[]
  ignoresUnavailableSegments: boolean
}

export type RouteAssessment = {
  outingDate: string
  bulletin: BulletinInfo | null
  segments: SegmentAssessment[]
  summary: RouteSummary
  equipment: Equipment
  attributions: string[]
}

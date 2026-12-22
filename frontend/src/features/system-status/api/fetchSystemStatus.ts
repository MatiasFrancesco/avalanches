export type HealthStatus = 'healthy' | 'degraded' | 'unhealthy'

export type HealthComponent = {
  name: string
  status: HealthStatus
}

export type HealthReport = {
  status: HealthStatus
  checkedAt: string
  components: HealthComponent[]
}

export type SystemStatusView =
  | { kind: 'checking' }
  | { kind: 'operational' }
  | { kind: 'impaired'; affectedComponents: string[] }
  | { kind: 'unavailable' }

const HEALTH_ENDPOINT = '/api/health'
export const STATUS_REQUEST_TIMEOUT_MS = 5000
const HTTP_OK = 200
const HTTP_SERVICE_UNAVAILABLE = 503
const HEALTH_REPORT_STATUS_CODES = [HTTP_OK, HTTP_SERVICE_UNAVAILABLE]
const UNAVAILABLE: SystemStatusView = { kind: 'unavailable' }

export async function fetchSystemStatus(): Promise<SystemStatusView> {
  // AbortController + setTimeout instead of AbortSignal.timeout: Vitest fake timers cannot drive the native one.
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), STATUS_REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(HEALTH_ENDPOINT, { signal: controller.signal })
    if (!HEALTH_REPORT_STATUS_CODES.includes(response.status)) {
      return UNAVAILABLE
    }
    const body: unknown = await response.json()
    return isHealthReport(body) ? toSystemStatusView(body) : UNAVAILABLE
  } catch {
    return UNAVAILABLE
  } finally {
    clearTimeout(timeoutId)
  }
}

const HEALTH_STATUSES: readonly unknown[] = ['healthy', 'degraded', 'unhealthy'] satisfies HealthStatus[]

function isHealthStatus(value: unknown): value is HealthStatus {
  return HEALTH_STATUSES.includes(value)
}

function isHealthComponent(value: unknown): value is HealthComponent {
  return (
    typeof value === 'object' &&
    value !== null &&
    'name' in value &&
    typeof value.name === 'string' &&
    'status' in value &&
    isHealthStatus(value.status)
  )
}

function isHealthReport(value: unknown): value is HealthReport {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    isHealthStatus(value.status) &&
    'checkedAt' in value &&
    typeof value.checkedAt === 'string' &&
    'components' in value &&
    Array.isArray(value.components) &&
    value.components.every(isHealthComponent)
  )
}

function toSystemStatusView(report: HealthReport): SystemStatusView {
  if (report.status === 'healthy') {
    return { kind: 'operational' }
  }

  const affectedComponents = report.components
    .filter((component) => component.status !== 'healthy')
    .map((component) => component.name)
  return { kind: 'impaired', affectedComponents }
}

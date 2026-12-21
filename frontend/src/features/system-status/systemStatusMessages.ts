import type { SystemStatusView } from './api/fetchSystemStatus'

export type SystemStatusDescription = {
  headline: string
  details: string[]
}

export const CHECKING_MESSAGE = 'Verifica dello stato del servizio in corso…'
export const OPERATIONAL_MESSAGE = 'Servizio operativo'
export const IMPAIRED_MESSAGE = 'Servizio con problemi'
export const UNAVAILABLE_MESSAGE = 'Servizio non disponibile al momento'
export const RETRY_LATER_MESSAGE = 'Riprova più tardi.'

const COMPONENT_LABELS: Record<string, string> = {
  database: 'Database',
}

export function describeSystemStatus(view: SystemStatusView): SystemStatusDescription {
  switch (view.kind) {
    case 'checking':
      return { headline: CHECKING_MESSAGE, details: [] }
    case 'operational':
      return { headline: OPERATIONAL_MESSAGE, details: [] }
    case 'impaired':
      return { headline: IMPAIRED_MESSAGE, details: view.affectedComponents.map(describeUnreachableComponent) }
    case 'unavailable':
      return { headline: UNAVAILABLE_MESSAGE, details: [RETRY_LATER_MESSAGE] }
  }
}

function describeUnreachableComponent(name: string): string {
  return `${COMPONENT_LABELS[name] ?? name} non raggiungibile`
}

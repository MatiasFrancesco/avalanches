import { useEffect, useState } from 'react'
import type { SystemStatusView } from './api/fetchSystemStatus'
import { describeSystemStatus } from './systemStatusMessages'

type SystemStatusProps = {
  loadStatus: () => Promise<SystemStatusView>
}

export function SystemStatus({ loadStatus }: SystemStatusProps) {
  const [view, setView] = useState<SystemStatusView>({ kind: 'checking' })

  useEffect(() => {
    let isMounted = true
    void loadStatus().then((loadedView) => {
      if (isMounted) {
        setView(loadedView)
      }
    })
    return () => {
      isMounted = false
    }
  }, [loadStatus])

  const { headline, details } = describeSystemStatus(view)

  return (
    <div role="status" aria-live="polite">
      <p>{headline}</p>
      {details.length > 0 && (
        <ul>
          {details.map((detail) => (
            <li key={detail}>{detail}</li>
          ))}
        </ul>
      )}
    </div>
  )
}

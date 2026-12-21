import type { SystemStatusView } from '../features/system-status/api/fetchSystemStatus'
import { SystemStatus } from '../features/system-status/SystemStatus'
import { Disclaimer } from '../shared/ui/Disclaimer'

type AppProps = {
  loadStatus: () => Promise<SystemStatusView>
}

export function App({ loadStatus }: AppProps) {
  return (
    <>
      <header>
        <h1>Valanghe</h1>
      </header>
      <main>
        <SystemStatus loadStatus={loadStatus} />
        <Disclaimer />
      </main>
    </>
  )
}

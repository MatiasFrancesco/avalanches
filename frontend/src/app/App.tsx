import type { OutingDates } from '../features/route-planner/api/types'
import { RoutePlanner } from '../features/route-planner/RoutePlanner'
import type { AssessRoute } from '../features/route-planner/useRouteAssessment'
import type { SystemStatusView } from '../features/system-status/api/fetchSystemStatus'
import { SystemStatus } from '../features/system-status/SystemStatus'
import { Disclaimer } from '../shared/ui/Disclaimer'

type AppProps = {
  loadStatus: () => Promise<SystemStatusView>
  loadOutingDates: () => Promise<OutingDates>
  assessRoute: AssessRoute
}

export function App({ loadStatus, loadOutingDates, assessRoute }: AppProps) {
  return (
    <>
      <header>
        <h1>Valanghe</h1>
      </header>
      <main>
        <SystemStatus loadStatus={loadStatus} />
        <RoutePlanner loadOutingDates={loadOutingDates} assessRoute={assessRoute} />
        <Disclaimer />
      </main>
    </>
  )
}

import { I18nProvider } from 'react-aria-components'
import type { OutingDates } from '../features/route-planner/api/types'
import { RoutePlanner } from '../features/route-planner/RoutePlanner'
import type { SavedRouteStore } from '../features/route-planner/saved-routes/savedRouteStore'
import type { AssessRoute } from '../features/route-planner/useRouteAssessment'
import type { FindPlaces } from '../features/route-planner/waypoints/usePlaceSearch'
import type { SystemStatusView } from '../features/system-status/api/fetchSystemStatus'
import { SystemStatus } from '../features/system-status/SystemStatus'
import { Disclaimer } from '../shared/ui/Disclaimer'

type AppProps = {
  loadStatus: () => Promise<SystemStatusView>
  loadOutingDates: () => Promise<OutingDates>
  assessRoute: AssessRoute
  findPlaces: FindPlaces
  savedRouteStore: SavedRouteStore
}

const APP_LOCALE = 'it-IT'

export function App({ loadStatus, loadOutingDates, assessRoute, findPlaces, savedRouteStore }: AppProps) {
  return (
    <I18nProvider locale={APP_LOCALE}>
      {/* Da 768 px la pagina è alta quanto la finestra: scorre solo il pannello (FR-004). */}
      <div className="flex flex-col gap-4 p-4 md:h-dvh">
        {/* In colonna sugli schermi stretti: affiancato, lo stato cambierebbe riga al suo arrivo e sposterebbe la mappa (CLS). */}
        <header className="flex flex-col md:flex-row md:items-baseline md:justify-between md:gap-4">
          <h1>Valanghe</h1>
          <SystemStatus loadStatus={loadStatus} />
        </header>
        <main className="flex min-h-0 flex-1 flex-col gap-4">
          <RoutePlanner
            loadOutingDates={loadOutingDates}
            assessRoute={assessRoute}
            findPlaces={findPlaces}
            savedRouteStore={savedRouteStore}
          />
          <Disclaimer />
        </main>
      </div>
    </I18nProvider>
  )
}

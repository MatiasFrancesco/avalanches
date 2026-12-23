import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { assessRoute } from './features/route-planner/api/assessRoute'
import { fetchOutingDates } from './features/route-planner/api/fetchOutingDates'
import { fetchSystemStatus } from './features/system-status/api/fetchSystemStatus'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root not found in index.html')
}

createRoot(rootElement).render(
  <StrictMode>
    <App loadStatus={fetchSystemStatus} loadOutingDates={fetchOutingDates} assessRoute={assessRoute} />
  </StrictMode>,
)

---

description: "Task list per la feature 001-project-skeleton"
---

# Tasks: Scheletro del progetto (backend, frontend e database)

**Input**: documenti di design in `specs/001-project-skeleton/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: **obbligatori** (constitution, Principio I). Ogni comportamento ha una coppia di task:

- un task **Red**, che scrive un solo test e lo esegue, verificando che fallisca per il motivo atteso (un'asserzione, non un errore di compilazione);
- un task **Green + Refactor**, che scrive il codice minimo per farlo passare, esegue tutta la suite e poi rifattorizza secondo il Clean Code, a suite verde.

In C#, se il test non compila per un tipo mancante, nel Red si aggiunge lo stub minimo che compila (firma vuota o `throw new NotImplementedException()`), così che il fallimento sia un'asserzione.

**Organization**: task raggruppati per user story; ogni story è verificabile da sola.

**Probity:**
- I file di configurazione (`.csproj`, `.slnx`, `*.props`, JSON, YAML, `*.config.ts`) non hanno comportamento e si scrivono senza test.
- I file di codice (`.cs`, `.ts`, `.tsx`, `.css`, `.html`) richiedono un test che fallisce prima.
- Tutti i file si scrivono con `Write`/`Edit`, mai dalla shell.
- Se Probity blocca un file di supporto ai test (es. `frontend/src/test/setup.ts`), fermarsi e chiedere all'utente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: eseguibile in parallelo (file diversi, nessuna dipendenza da task incompleti)
- **[Story]**: user story di riferimento (US1, US2, US3)

## Path Conventions

Web app: `backend/src/`, `backend/tests/`, `frontend/src/`, `frontend/e2e/`; script e Compose alla radice.

---

## Phase 1: Setup (configurazione condivisa, senza comportamento)

**Purpose**: creare progetti e configurazioni secondo [plan.md](./plan.md) e [research.md](./research.md) R1, R9–R11. Nessun file di codice.

- [X] T001 Aggiornare `.gitignore` alla radice con `bin/`, `obj/`, `*.user`, `frontend/dist/`, `frontend/coverage/`, `frontend/playwright-report/`, `frontend/test-results/`
- [X] T002 [P] Creare `.editorconfig` alla radice (indentazione 4 spazi per C#, 2 per TS/JSON/YAML, fine riga LF, regole di stile C# di base: `var`, namespace file-scoped, campi privati `_camelCase`)
- [X] T003 [P] Creare `backend/global.json` (SDK `10.0.400`, `rollForward: latestFeature`) come da research R1
- [X] T004 [P] Creare `backend/Directory.Build.props` (`net10.0`, `Nullable` e `ImplicitUsings` attivi, `TreatWarningsAsErrors`, `AnalysisLevel` `latest-recommended`) come da research R1
- [X] T005 [P] Creare `backend/Directory.Packages.props` con la gestione centralizzata delle versioni. Pacchetti: `Microsoft.AspNetCore.OpenApi` 10.0.x, `Scalar.AspNetCore` 3.x, `Npgsql.DependencyInjection` 10.x, `xunit.v3`, `xunit.runner.visualstudio`, `Microsoft.NET.Test.Sdk`, `Microsoft.AspNetCore.Mvc.Testing` 10.0.x, `Testcontainers.PostgreSql` 4.x, `TngTech.ArchUnitNET.xUnitV3`, `Microsoft.Extensions.TimeProvider.Testing`
- [X] T006 Creare i progetti di produzione:
  - `backend/src/Valanghe.Domain/Valanghe.Domain.csproj`: nessun riferimento;
  - `backend/src/Valanghe.Application/Valanghe.Application.csproj`: riferisce Domain;
  - `backend/src/Valanghe.Infrastructure/Valanghe.Infrastructure.csproj`: riferisce Application e Domain, più i pacchetti `Npgsql.DependencyInjection` e `Microsoft.Extensions.Diagnostics.HealthChecks`;
  - `backend/src/Valanghe.Api/Valanghe.Api.csproj`: SDK Web; riferisce Application e Infrastructure, più `Microsoft.AspNetCore.OpenApi` e `Scalar.AspNetCore`.
- [X] T007 Creare i progetti di test:
  - `backend/tests/Valanghe.Api.Tests/Valanghe.Api.Tests.csproj`: riferisce Api; pacchetti xUnit v3, Mvc.Testing, Testcontainers.PostgreSql, TimeProvider.Testing;
  - `backend/tests/Valanghe.Infrastructure.Tests/Valanghe.Infrastructure.Tests.csproj`: riferisce Infrastructure; xUnit v3, Testcontainers.PostgreSql;
  - `backend/tests/Valanghe.ArchitectureTests/Valanghe.ArchitectureTests.csproj`: riferisce tutti e quattro i progetti di produzione; xUnit v3, ArchUnitNET.
- [X] T008 Creare `backend/Valanghe.slnx` con le cartelle `src` e `tests` e i sette progetti di T006–T007
- [X] T009 [P] Creare `backend/src/Valanghe.Api/appsettings.json` (logging), `backend/src/Valanghe.Api/appsettings.Development.json` (`ConnectionStrings:Valanghe` verso `localhost:5433`, porta aggiornata in T041, database `valanghe`, utente `valanghe`, password `valanghe_dev`) e `backend/src/Valanghe.Api/Properties/launchSettings.json` (profilo `http` su `http://localhost:5080`, `ASPNETCORE_ENVIRONMENT=Development`), come da research R10–R11
- [X] T010 [P] Creare alla radice `compose.yaml` e `.env.example` come da research R10–R11:
  - `compose.yaml`: servizio `db` con `postgres:18-alpine`, variabili `POSTGRES_DB`, `POSTGRES_USER` e `POSTGRES_PASSWORD` con default sovrascrivibili, porta `${VALANGHE_DB_PORT:-5433}` (aggiornata in T041), healthcheck `pg_isready`, volume nominato `valanghe-db-data`;
  - `.env.example`: documenta `VALANGHE_DB_PORT` e `VALANGHE_DB_PASSWORD`.
- [X] T011 [P] Creare i file di configurazione del frontend come da research R9:
  - `frontend/package.json`:
    - dipendenze: React 19.3, Vite 8, `@vitejs/plugin-react` 6, TypeScript 6.0, Vitest 5, jsdom, Testing Library (`react`, `dom`, `jest-dom`, `user-event`), Playwright 1.66, `@axe-core/playwright`, ESLint 10, `typescript-eslint`, `eslint-plugin-react-hooks`, `@types/react`, `@types/react-dom`;
    - script: `dev`, `build`, `preview`, `test` (`vitest run`), `test:e2e` (`playwright test`), `lint`.
  - `frontend/tsconfig.json`, `frontend/tsconfig.app.json` (`strict`), `frontend/tsconfig.node.json`.
- [X] T012 [P] Creare `frontend/vite.config.ts`:
  - server su porta 5173 con `strictPort`;
  - proxy `/api` verso `http://localhost:5080`;
  - sezione `test` di Vitest: ambiente `jsdom`, `setupFiles: ['src/test/setup.ts']`, include `src/**/*.test.{ts,tsx}`.
- [X] T013 [P] Creare `frontend/eslint.config.js` (flat config: `typescript-eslint` recommended, `react-hooks`) e `frontend/playwright.config.ts`:
  - `testDir: 'e2e'`, solo Chromium;
  - `webServer` che esegue `npm run build && npm run preview -- --port 4173 --strictPort`;
  - `baseURL` `http://localhost:4173`.
- [X] T014 Aggiornare `package.json` alla radice con `concurrently` 10 tra le devDependencies e gli script (research R10):
  - `dev`: `docker compose up -d --wait db`, poi `concurrently` con i nomi `api,web` che esegue `dotnet watch --project backend/src/Valanghe.Api` e `npm --prefix frontend run dev`;
  - `test`: `dotnet test backend/Valanghe.slnx`, poi `npm --prefix frontend test`, poi `npm --prefix frontend run test:e2e`;
  - `lint`: `dotnet build backend/Valanghe.slnx` e `npm --prefix frontend run lint`.
- [X] T015 Installare le dipendenze dalla shell (consentito):
  - `npm install` alla radice;
  - `npm --prefix frontend install`;
  - `npx --prefix frontend playwright install chromium`;
  - `dotnet restore backend/Valanghe.slnx`.
  
  Verificare che il restore riesca e che `docker compose config` sia valido.
- [X] T016 Creare `frontend/src/test/setup.ts` con l'import di `@testing-library/jest-dom/vitest`. È supporto ai test, non codice di produzione: se Probity lo blocca, chiedere all'utente.

**Checkpoint**: dipendenze installate; la configurazione è completa. Il backend non compila ancora per intero, perché manca `Program.cs`: nasce in Phase 2 da un test.

---

## Phase 2: Foundational (host del backend, errori, contratto API)

**Purpose**: host ASP.NET Core minimo con errori uniformi e OpenAPI (FR-007, FR-008, research R5), su cui si appoggiano tutte le story.

**⚠️ CRITICAL**: nessuna user story del backend può iniziare prima della fine di questa fase.

- [X] T017 [Red] Creare `backend/tests/Valanghe.Api.Tests/Infrastructure/ApiFactory.cs`: `WebApplicationFactory<Program>`, ambiente `Development`, senza database. Creare anche `backend/tests/Valanghe.Api.Tests/ErrorHandling/ProblemDetailsTests.cs` con il test `GetUnknownRoute_Returns404AsProblemDetails` (404, `Content-Type` `application/problem+json`). Lo stub minimo di `backend/src/Valanghe.Api/Program.cs` (builder, build, run, `public partial class Program;`) serve solo a compilare. Eseguire e vedere fallire l'asserzione sul content type.
- [X] T018 [Green + Refactor] In `backend/src/Valanghe.Api/Program.cs`: `AddControllers`, `AddProblemDetails`, `UseExceptionHandler`, `UseStatusCodePages`, `MapControllers`. Suite verde.
- [X] T019 [Red] Aggiungere in `backend/tests/Valanghe.Api.Tests/ErrorHandling/ProblemDetailsTests.cs` il test `UnhandledException_Returns500AsProblemDetailsWithoutStackTrace`. Usa un controller di prova definito nel progetto di test e registrato nella factory con `AddApplicationPart`; la risposta deve essere 500 `application/problem+json`, senza il messaggio dell'eccezione né lo stack trace. Vedere fallire.
- [X] T020 [Green + Refactor] Configurare il gestore delle eccezioni in `backend/src/Valanghe.Api/Program.cs` perché restituisca ProblemDetails senza dettagli interni, anche in Development. Suite verde. *(Esito: il test di T019 è passato subito con la configurazione di T018. È registrato come test di caratterizzazione, e non è servito codice aggiuntivo.)*
- [X] T021 [Red] Creare `backend/tests/Valanghe.Api.Tests/OpenApi/OpenApiDocumentTests.cs` con i test `OpenApiDocument_IsServedInDevelopment` (`GET /openapi/v1.json` → 200 JSON) e `ScalarUi_IsServedInDevelopment` (`GET /scalar` → 200). Scrivere un test alla volta: Red, poi T022.
- [X] T022 [Green + Refactor] In `backend/src/Valanghe.Api/Program.cs`: `AddOpenApi`, `MapOpenApi` e `MapScalarApiReference`, solo se `IsDevelopment()`. Suite verde. *(Esito: due cicli, uno per test. Entrambi i test sono stati visti fallire con 404 prima del Green.)*
- [X] T023 [Red] Aggiungere `OpenApiDocument_IsNotServedInProduction` in `backend/tests/Valanghe.Api.Tests/OpenApi/OpenApiDocumentTests.cs`: factory con ambiente `Production`, risposta 404. Vedere fallire, oppure, se passa già grazie a T022, registrarlo come test di caratterizzazione. Poi Green e Refactor se serve. *(Esito: passato subito grazie a T022. È registrato come test di caratterizzazione.)*

**Checkpoint**: `dotnet test backend/Valanghe.slnx` è verde; host, errori uniformi e OpenAPI sono pronti.

---

## Phase 3: User Story 1 - Avviare l'ambiente con un comando e verificarne lo stato (Priority: P1) 🎯 MVP

**Goal**: database, backend e frontend si avviano con `npm run dev`. `GET /api/health` riporta lo stato complessivo e quello del database, con 200 o 503 (FR-001, FR-002, FR-005, FR-006, FR-017).

**Independent Test**: [quickstart.md](./quickstart.md), scenari 1–3. Da clone pulito, `npm run dev`, poi `GET /api/health`: `healthy`. Con `docker compose stop db` la risposta è 503 `unhealthy` entro circa 3 s.

### Infrastructure: verifica del database (research R3)

- [X] T024 [US1] [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Persistence/PostgresContainerFixture.cs` (Testcontainers `postgres:18-alpine`, condiviso con `IAsyncLifetime`/collection fixture) e `backend/tests/Valanghe.Infrastructure.Tests/Persistence/DatabaseHealthCheckTests.cs` con `CheckHealthAsync_ReturnsHealthy_WhenDatabaseIsReachable`. Lo stub di `backend/src/Valanghe.Infrastructure/Persistence/DatabaseHealthCheck.cs` restituisce `Unhealthy`. Vedere fallire.
- [X] T025 [US1] [Green + Refactor] Implementare `DatabaseHealthCheck` (`IHealthCheck`) in `backend/src/Valanghe.Infrastructure/Persistence/DatabaseHealthCheck.cs`: apre una connessione dal `NpgsqlDataSource` iniettato ed esegue `SELECT 1`. Suite verde.
- [X] T026 [US1] [Red] Aggiungere `CheckHealthAsync_ReturnsUnhealthy_WhenDatabaseIsUnreachable` in `backend/tests/Valanghe.Infrastructure.Tests/Persistence/DatabaseHealthCheckTests.cs`: data source verso una porta chiusa, nessuna eccezione propagata. Vedere fallire.
- [X] T027 [US1] [Green + Refactor] Gestire in `DatabaseHealthCheck` gli errori di connessione e di cancellazione, restituendo `Unhealthy` con l'eccezione allegata (non esposta dal DTO). Suite verde. *(Esito: si intercetta solo `NpgsqlException`, che copre anche il timeout di connessione. La cancellazione per il timeout di 3 s la gestisce già `HealthCheckService`, che la riporta come `Unhealthy`; una cancellazione chiesta dal chiamante deve invece propagarsi.)*
- [X] T028 [US1] [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/DependencyInjectionTests.cs` con `AddInfrastructure_RegistersDatabaseHealthCheckWithThreeSecondTimeout`. Legge `HealthCheckServiceOptions`: deve esserci una registrazione `database` con `Timeout` di 3 s. Stub di `backend/src/Valanghe.Infrastructure/DependencyInjection.cs` vuoto. Vedere fallire.
- [X] T029 [US1] [Green + Refactor] Implementare `AddInfrastructure(IServiceCollection, IConfiguration)` in `backend/src/Valanghe.Infrastructure/DependencyInjection.cs`: `AddNpgsqlDataSource` dalla connection string `Valanghe` e `AddHealthChecks().AddCheck<DatabaseHealthCheck>(...)`. Il nome del check e il timeout sono costanti con nome. Suite verde.
- [X] T030 [US1] [Red] Aggiungere `AddInfrastructure_Throws_WhenConnectionStringIsMissing` in `backend/tests/Valanghe.Infrastructure.Tests/DependencyInjectionTests.cs`: `InvalidOperationException` con un messaggio che nomina `ConnectionStrings:Valanghe`. Vedere fallire.
- [X] T031 [US1] [Green + Refactor] Validare la connection string in `backend/src/Valanghe.Infrastructure/DependencyInjection.cs`. Suite verde.

### Api: `GET /api/health` (research R2, R6; [contracts/openapi.yaml](./contracts/openapi.yaml))

- [X] T032 [US1] [Red] Creare `backend/tests/Valanghe.Api.Tests/Infrastructure/PostgresApiFactory.cs`: factory con container PostgreSQL condiviso; la connection string `Valanghe` punta al container e permette di sostituire il `TimeProvider`. Creare anche `backend/tests/Valanghe.Api.Tests/Health/HealthEndpointTests.cs` con `GetHealth_Returns200AndHealthy_WhenDatabaseIsReachable`. Il test verifica:
  - `HealthReportDto.status` = `healthy` ([data-model.md](./data-model.md) `HealthReportDto.status`, `HealthStatus`);
  - `HealthReportDto.components` contiene `database` con `HealthComponentDto.status` = `healthy` ([data-model.md](./data-model.md) `HealthReportDto.components`, `HealthComponentDto.name`, `HealthComponentDto.status`).
  
  Vedere fallire (404). *(Esito: il `TimeProvider` si sostituisce nel singolo test con `ConfigureTestServices`, senza codice dedicato nella factory.)*
- [X] T033 [US1] [Green + Refactor] Implementare:
  - `backend/src/Valanghe.Api/Dtos/HealthReportDto.cs` e `backend/src/Valanghe.Api/Dtos/HealthComponentDto.cs`, con i campi di [data-model.md](./data-model.md) `HealthReportDto.status`, `HealthReportDto.components`, `HealthComponentDto.name` e `HealthComponentDto.status`;
  - la serializzazione di `HealthStatus` in minuscolo, come in [data-model.md](./data-model.md) `HealthStatus`;
  - `backend/src/Valanghe.Api/Controllers/HealthController.cs` (`GET /api/health` tramite `HealthCheckService`);
  - in `backend/src/Valanghe.Api/Program.cs`: `AddInfrastructure`, più la configurazione JSON degli enum.
  
  Aggiornare `ApiFactory` (T017) in modo che i test della Phase 2 restino verdi, per esempio fornendo una connection string fittizia. Suite verde.
- [X] T034 [US1] [Red] Aggiungere `GetHealth_Returns503AndUnhealthy_WhenDatabaseIsUnreachable` in `backend/tests/Valanghe.Api.Tests/Health/HealthEndpointTests.cs`. La factory usa una connection string verso una porta chiusa. Il test verifica:
  - HTTP 503 con il corpo presente;
  - `HealthReportDto.status` = `unhealthy` e componente `database` `unhealthy` ([data-model.md](./data-model.md) `HealthReportDto.status`, `HealthComponentDto.status`; codici HTTP da [data-model.md](./data-model.md) `HealthStatus`).
  
  Vedere fallire (200).
- [X] T035 [US1] [Green + Refactor] Mappare lo stato complessivo sul codice HTTP in `backend/src/Valanghe.Api/Controllers/HealthController.cs` (`healthy`/`degraded` → 200, `unhealthy` → 503). Suite verde.
- [X] T036 [US1] [Red] Aggiungere `GetHealth_ReportsCheckedAtFromInjectedTimeProvider` in `backend/tests/Valanghe.Api.Tests/Health/HealthEndpointTests.cs`: con `FakeTimeProvider` fissato a un istante, `HealthReportDto.checkedAt` coincide, in UTC ISO 8601 ([data-model.md](./data-model.md) `HealthReportDto.checkedAt`). Vedere fallire.
- [X] T037 [US1] [Green + Refactor] Iniettare `TimeProvider` in `HealthController` e registrare `TimeProvider.System` in `backend/src/Valanghe.Api/Program.cs` (research R6). Suite verde.
- [X] T038 [US1] [Red] Aggiungere `GetHealth_ExposesOnlyContractFields` in `backend/tests/Valanghe.Api.Tests/Health/HealthEndpointTests.cs`. Le proprietà JSON devono essere esattamente `status`, `checkedAt` e `components`; ogni componente ha esattamente `name` e `status` ([contracts/openapi.yaml](./contracts/openapi.yaml) `HealthReport`, `additionalProperties: false`; [data-model.md](./data-model.md) `HealthComponentDto.name`). Vedere fallire, oppure registrarlo come caratterizzazione se passa già. *(Esito: passato subito, registrato come caratterizzazione.)*
- [X] T039 [US1] [Red] Aggiungere `OpenApiDocument_DescribesHealthEndpointWith200And503` in `backend/tests/Valanghe.Api.Tests/OpenApi/OpenApiDocumentTests.cs`: il documento contiene `/api/health` con le risposte 200 e 503 e lo schema del report. Vedere fallire.
- [X] T040 [US1] [Green + Refactor] Annotare `HealthController` con `ProducesResponseType` per 200 e 503 (`HealthReportDto`). Estrarre il mapping `HealthReport` → `HealthReportDto` in un metodo factory con un nome chiaro, per esempio `HealthReportDto.From(report, checkedAt)`. Suite verde.

### Avvio con un comando (research R10)

- [X] T041 [US1] Verificare l'avvio seguendo [quickstart.md](./quickstart.md), scenari 1–3: `npm run dev` avvia db, api e web; `GET /api/health` → 200; con il db fermo → 503 entro circa 3 s; 404 → problem+json; `/openapi/v1.json` e `/scalar` sono raggiungibili. Correggere solo la configurazione (T009, T010, T014) se serve. *(Esito: un PostgreSQL locale sulla 5432 intercettava le connessioni, quindi la porta di default del database è passata a 5433 (research R10). Dopo la correzione: 200 `healthy` anche tramite il proxy Vite; con il db fermo 503 `unhealthy` in meno di 0,1 s; 404 problem+json; OpenAPI e Scalar 200.)*

**Checkpoint**: la User Story 1 è funzionante e verificabile da sola (MVP).

---

## Phase 4: User Story 2 - Aprire l'applicazione e vedere la pagina iniziale (Priority: P2)

**Goal**: pagina iniziale con nome, disclaimer e stato del servizio a parole, accessibile e responsive (FR-010–FR-013; [contracts/ui-home.md](./contracts/ui-home.md)).

**Independent Test**: [quickstart.md](./quickstart.md), scenario 4. Inoltre i test end-to-end con API simulata girano senza backend.

### Client API: `fetchSystemStatus` (research R9)

- [X] T042 [P] [US2] [Red] Creare `frontend/src/features/system-status/api/fetchSystemStatus.test.ts` con il test "restituisce operational quando il report è healthy": risposta 200 simulata con `vi.stubGlobal('fetch', …)`, risultato `kind: 'operational'` ([data-model.md](./data-model.md) `SystemStatusView.kind`). Stub che lancia un errore. Vedere fallire.
- [X] T043 [US2] [Green + Refactor] Implementare `frontend/src/features/system-status/api/fetchSystemStatus.ts`: `GET /api/health`, con i tipi `HealthReport` e `SystemStatusView` da [data-model.md](./data-model.md) (`HealthReportDto.status`, `HealthStatus`, `SystemStatusView.kind`). Suite verde.
- [X] T044 [US2] [Red] Aggiungere in `fetchSystemStatus.test.ts` i test "restituisce impaired con i componenti coinvolti" (503 `unhealthy` con `database` `unhealthy`, e 200 `degraded`): il risultato atteso è `kind: 'impaired'` con `affectedComponents: ['database']` ([data-model.md](./data-model.md) `SystemStatusView.kind`, `SystemStatusView.affectedComponents`, `HealthComponentDto.status`). Un test alla volta. Vedere fallire.
- [X] T045 [US2] [Green + Refactor] Gestire `impaired` in `fetchSystemStatus.ts`. Suite verde.
- [X] T046 [US2] [Red] Aggiungere in `fetchSystemStatus.test.ts` i test che portano a `unavailable` ([data-model.md](./data-model.md) `SystemStatusView.kind`), uno alla volta, ciascuno seguito dal suo Green (T047):
  - errore di rete;
  - nessuna risposta entro 5 s: `vi.useFakeTimers()`, un `fetch` simulato che resta in attesa finché il segnale non viene annullato, poi `vi.advanceTimersByTimeAsync(5000)`;
  - codice HTTP diverso da 200/503 (es. 500);
  - corpo non conforme a `HealthReport`.
- [X] T047 [US2] [Green + Refactor] In `fetchSystemStatus.ts`:
  - timeout con `AbortController` + `setTimeout`, usando la costante con nome `STATUS_REQUEST_TIMEOUT_MS = 5000` e annullando il timer al termine della richiesta. Non `AbortSignal.timeout`: è nativo e i timer simulati di Vitest non lo controllano (research R9);
  - type guard sul corpo;
  - nessuna eccezione propagata al chiamante.
  
  Suite verde.
  
  *(Esito: 11 test. Oltre ai casi elencati, test di caratterizzazione per 200 `degraded`, corpo con `components` non array e report senza componenti; test separati per stato del report non riconosciuto, componente con stato non riconosciuto e `checkedAt` mancante, che hanno guidato le type guard una alla volta.)*

### Testi dello stato ([contracts/ui-home.md](./contracts/ui-home.md))

- [X] T048 [P] [US2] [Red] Creare `frontend/src/features/system-status/systemStatusMessages.test.ts`. Per ogni `SystemStatusView.kind` ([data-model.md](./data-model.md)), testo principale e dettagli come nella tabella "Messaggi di stato" del contratto UI. `database` → "Database non raggiungibile"; un nome sconosciuto si mostra così come arriva. Un test alla volta. Vedere fallire.
- [X] T049 [US2] [Green + Refactor] Implementare `frontend/src/features/system-status/systemStatusMessages.ts`, con i testi come costanti con nome. Suite verde. *(Esito: la variante `{ kind: 'checking' }` di `SystemStatusView` è stata aggiunta in `fetchSystemStatus.ts` quando il primo test l'ha richiesta. `describeSystemStatus` è uno `switch` esaustivo su `kind`.)*

### Componenti

- [X] T050 [US2] [Red] Creare `frontend/src/features/system-status/SystemStatus.test.tsx`. Il componente riceve una funzione `loadStatus` e mostra in `role="status"`:
  - prima "Verifica dello stato del servizio in corso…";
  - poi "Servizio operativo".
  
  Vedere fallire.
- [X] T051 [US2] [Green + Refactor] Implementare `frontend/src/features/system-status/SystemStatus.tsx`: regione `role="status"` con `aria-live="polite"`, testi da `systemStatusMessages`, icona solo decorativa (`aria-hidden`). Suite verde. *(Esito: nessuna icona, che il contratto UI dichiara facoltativa. In `frontend/src/test/setup.ts` è stato aggiunto `cleanup()` dopo ogni test: con i globals di Vitest disattivati Testing Library non lo registra da sola.)*
- [X] T052 [US2] [Red] Aggiungere in `SystemStatus.test.tsx` i casi `impaired` (testo principale e una riga per componente) e `unavailable` (testo principale e "Riprova più tardi."). Un test alla volta. Vedere fallire. *(Esito: `impaired` è fallito come atteso; `unavailable` è passato subito, perché il rendering dei dettagli era già generico, e resta come caratterizzazione.)*
- [X] T053 [US2] [Green + Refactor] Completare il rendering di `impaired` e `unavailable` in `SystemStatus.tsx`. Suite verde.
- [X] T054 [P] [US2] [Red] Creare `frontend/src/shared/ui/Disclaimer.test.tsx`: il testo del disclaimer è quello di [contracts/ui-home.md](./contracts/ui-home.md). Vedere fallire.
- [X] T055 [US2] [Green + Refactor] Implementare `frontend/src/shared/ui/Disclaimer.tsx`. Suite verde.
- [X] T056 [US2] [Red] Creare `frontend/src/app/App.test.tsx`: un `banner` con titolo di livello 1 "Valanghe", un `main` con la regione di stato e il disclaimer visibile fuori dalla regione di stato. `loadStatus` è iniettabile per il test. Vedere fallire. *(Esito: tre test, uno per comportamento, ciascuno con il suo Green.)*
- [X] T057 [US2] [Green + Refactor] Implementare `frontend/src/app/App.tsx`, che compone `SystemStatus` (con `fetchSystemStatus` come default) e `Disclaimer`. Suite verde. *(Esito: `loadStatus` è una prop obbligatoria senza default, perché nessun test richiedeva il default; `fetchSystemStatus` viene passato da `main.tsx`, che è il punto di composizione.)*

### End-to-end (Playwright con API simulata tramite `page.route`)

- [X] T058 [US2] [Red] Creare `frontend/e2e/home.spec.ts` con il test "mostra nome, disclaimer e Servizio operativo": `/api/health` simulata 200 `healthy`; verifica il titolo del documento "Valanghe" e `lang="it"`. Vedere fallire (pagina assente).
- [X] T059 [US2] [Green + Refactor] Creare:
  - `frontend/index.html`: `lang="it"`, `<title>Valanghe</title>`, contenitore root;
  - `frontend/src/main.tsx`: monta `App` in `StrictMode`;
  - `frontend/src/app/app.css`: stili di base, layout fluido, focus visibile, contrasto ≥ 4.5:1.
  
  Suite verde.
  
  *(Esito: creati `index.html` e `main.tsx`; `app.css` non ancora, perché nessun test lo richiedeva: la pagina usa gli stili predefiniti del browser.)*
- [X] T060 [US2] [Red] Aggiungere in `frontend/e2e/home.spec.ts` il test "mostra Servizio non disponibile quando l'API non risponde" (`route.abort()`): il messaggio compare entro 10 s (SC-004). Vedere fallire, oppure registrarlo come caratterizzazione. *(Esito: caratterizzazione, passato subito.)*
- [X] T061 [US2] [Red] Aggiungere in `frontend/e2e/home.spec.ts` il test "nessuno scorrimento orizzontale a 360 px" (`scrollWidth <= clientWidth`) e il test "nessuna violazione axe serious o critical" (`@axe-core/playwright`). Un test alla volta. Vedere fallire, oppure registrarli come caratterizzazione. *(Esito: entrambi caratterizzazione, passati subito.)*
- [X] T062 [US2] [Green + Refactor] Correggere `frontend/src/app/app.css` e i componenti finché T060–T061 passano. Eseguire `npm --prefix frontend run lint`. Suite verde. *(Esito: nessuna correzione necessaria; lint, build, 23 test unitari e 4 end-to-end verdi. Scenario 4 verificato a mano con lo stack reale: "Servizio operativo", poi "Servizio con problemi / Database non raggiungibile" con il database fermo, poi "Servizio non disponibile al momento / Riprova più tardi." con l'API ferma.)*

**Checkpoint**: le User Story 1 e 2 funzionano; [quickstart.md](./quickstart.md) scenario 4 verificato a mano con lo stack reale.

---

## Phase 5: User Story 3 - Eseguire tutti i test con un comando (Priority: P3)

**Goal**: `npm test` esegue tutto e fallisce se un test fallisce. Le regole dei layer sono verificate automaticamente (FR-014, FR-015; research R7).

**Independent Test**: [quickstart.md](./quickstart.md), scenari 5–6.

Le regole dei layer sono codice di test, scritto in `LayerRules`. La loro capacità di fallire si dimostra applicandole a **tipi di prova che violano la regola, scritti nel progetto di test** (`Samples/`): mai con violazioni temporanee nel codice di produzione, che il Principio I vieta e Probity blocca. Ogni regola ha quindi due test:

- un test di **rilevamento**, che deve trovare la violazione nei tipi di prova: è il vero Red;
- un test di **guardia**, che applica la regola agli assembly di produzione e deve passare.

> **Decisione dell'utente (2026-12-22), che sostituisce l'impostazione sopra e T063–T065:** i tipi di prova in `Samples/` e i test di rilevamento sono test dei test e si sono rivelati impalcatura superflua (YAGNI). Le regole di **Domain e Application sono rinviate** alla prima feature che aggiunge tipi a quei layer: oggi sono vuoti e la regola non proteggerebbe nulla. In questa feature restano **solo i test di guardia** sugli assembly di produzione per i layer che contengono codice: `Infrastructure_DoesNotDependOnApi` e `Controllers_DoNotDependOnInfrastructure`, scritti direttamente nei test (niente `LayerRules`), con costanti con nome e `Because(...)`. Passano subito: sono **test di caratterizzazione** di un vincolo già rispettato, come T052 e T060. `LayerRules.cs`, `Samples/` e i test del Domain già scritti vanno rimossi.

- [X] T063 [P] [US3] [Red] Creare:
  - `backend/tests/Valanghe.ArchitectureTests/ArchitectureFixture.cs`: architettura ArchUnitNET caricata dai quattro assembly di produzione e dall'assembly di test, che contiene i tipi di prova;
  - `backend/tests/Valanghe.ArchitectureTests/LayerRules.cs`: stub del metodo della regola del Domain, che restituisce una regola sempre soddisfatta;
  - `backend/tests/Valanghe.ArchitectureTests/Samples/ViolatingDomain/SampleDomainPolicy.cs`: tipo di prova, nel namespace di prova che fa da Domain, che usa un tipo di `Valanghe.Infrastructure`;
  - `backend/tests/Valanghe.ArchitectureTests/LayerDependencyTests.cs` con `DomainRule_DetectsDependencyOnInfrastructure`: la regola applicata al namespace di prova deve riportare la violazione.
  
  Vedere fallire.

  *(Esito: eseguito come previsto, poi superato dalla decisione dell'utente riportata sopra: `LayerRules.cs`, `Samples/` e i test del Domain sono stati rimossi. `ArchitectureFixture` carica solo gli assembly di Infrastructure e Api.)*
- [X] T064 [US3] [Green + Refactor] Implementare in `LayerRules.cs` la regola del Domain con ArchUnitNET. È parametrica sul namespace del layer, così si applica sia ai tipi di prova sia agli assembly reali, e vieta Application, Infrastructure, Api, `Microsoft.AspNetCore`, `Microsoft.EntityFrameworkCore` e `Npgsql`.
  - Aggiungere il test di guardia `Domain_DoesNotDependOnOtherLayersOrFrameworks` sugli assembly di produzione.
  - Refactor: nomi dei layer e dei framework vietati come costanti con nome; messaggi di fallimento leggibili, con il nome della regola (`Because(...)`).
  
  Suite verde.

  *(Esito: rinviato alla prima feature che aggiunge tipi al Domain, per decisione dell'utente.)*
- [X] T065 [US3] [Red → Green + Refactor] Ripetere il ciclo di T063–T064 per ogni regola restante, una alla volta. Ogni regola ha il suo tipo di prova in `Samples/`, il test di rilevamento (Red), l'implementazione in `LayerRules.cs` (Green) e il test di guardia sugli assembly reali:
  - `ApplicationRule_DetectsDependencyOnInfrastructure` → `Application_DoesNotDependOnInfrastructureApiOrFrameworks`;
  - `InfrastructureRule_DetectsDependencyOnApi` → `Infrastructure_DoesNotDependOnApi`;
  - `ControllersRule_DetectsDependencyOnInfrastructure` → `Controllers_DoNotDependOnInfrastructure`.
  
  Suite verde.

  *(Esito: solo `Infrastructure_DoesNotDependOnApi` e `Controllers_DoNotDependOnInfrastructure`, come test di guardia di caratterizzazione direttamente in `LayerDependencyTests`, senza tipi di prova né test di rilevamento. La regola di Application è rinviata come quella del Domain.)*
- [X] T066 [US3] Verificare `npm test` alla radice ([quickstart.md](./quickstart.md), scenario 5): esegue backend, frontend unitario ed end-to-end; termina con codice 0 se tutto è verde e con codice ≠ 0 se un test viene fatto fallire di proposito (poi ripristinato). Misurare la durata (SC-005: meno di 5 minuti). Correggere solo lo script in `package.json` se serve.

  *(Esito: 16 test backend, 23 unitari e 4 end-to-end, codice 0 in 35–71 s. Probity ha bloccato la modifica temporanea di un test verde, quindi il fallimento è stato provocato senza toccare file: con `PLAYWRIGHT_BROWSERS_PATH` puntato a una cartella inesistente i 4 end-to-end falliscono e `npm test` esce con codice 1. Script invariato.)*

**Checkpoint**: tutte le user story funzionano e sono verificabili da sole.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T067 [P] Creare `README.md` alla radice (FR-004): descrizione del progetto, disclaimer, prerequisiti, preparazione, `npm run dev`, `npm test`, `npm run lint`, indirizzi (5173, 5080, `/scalar`), variabili di `.env.example`, link a constitution e spec

  *(Esito: aggiunto anche `npm --prefix frontend run build`, perché `npm run lint` non controlla i tipi del frontend.)*
- [X] T068 Passata di refactor Clean Code su tutto il codice della feature (nomi, costanti, funzioni piccole, nessun codice morto). `npm run lint` senza errori né warning, `npm test` verde.

  *(Esito: tolti gli export non usati delle costanti dei messaggi e di `DISCLAIMER_TEXT`; estratta la costante `UNAVAILABLE` in `fetchSystemStatus`; `LayerDependencyTests` reso `sealed` come le altre classi di test. Probity ha bloccato la rimozione della classe CSS `disclaimer`, che non ha stili ed è rimasta. Lint con 0 avvisi e 0 errori, build e `npm test` verdi.)*
- [X] T069 Eseguire tutta la validazione di [quickstart.md](./quickstart.md) (scenari 1–8) e annotare gli esiti. Comprende Lighthouse sulla build di produzione (SC-008: LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 200 ms come indicatore di INP ≤ 200 ms) e l'avvio con una porta occupata.

  *(Esito, 2026-12-22:*
  - *Scenario 1: `npm run dev` pronto in 19 s, database sano, API su 5080, frontend su 5173.*
  - *Scenario 2: 200 `healthy`; con il database fermo 503 `unhealthy` in 0,06 s.*
  - *Scenario 3: 404 `application/problem+json`; OpenAPI con `/api/health`, 200, 503 e `HealthReportDto`; `/scalar` reindirizza (302) a `/scalar/`, che risponde 200.*
  - *Scenario 4: "Servizio operativo", poi "Servizio con problemi / Database non raggiungibile", poi "Servizio non disponibile al momento / Riprova più tardi.". I 360 px sono coperti dall'end-to-end; la pagina non ha elementi focalizzabili.*
  - *Scenario 5: vedi T066.*
  - *Scenario 6: la verifica manuale è riservata a una persona.*
  - *Scenario 7: Lighthouse non è installato, e scaricarlo richiede il consenso dell'utente. Misura sostitutiva con le API Performance del browser sulla build di produzione, senza throttling: LCP 88 ms, CLS 0,003, nessun long task (TBT 0 ms). Il Lighthouse in modalità Mobile resta da eseguire.*
  - *Scenario 8: con la 5173 occupata da un altro Vite dello stesso progetto, il processo `web` fallisce subito per il lock di Vite 8 (`vite:command-lock`, che cita `http://localhost:5173/`) e `concurrently` chiude tutto con codice 1. Con la 5433 occupata da un altro container, `docker compose up` fallisce con "port is already allocated" e il backend non parte. Liberate le porte, il database riparte sano.*
  - *Nota: fermare `npm run dev` dal task in background lascia orfani i processi `dotnet watch` su Windows; sono stati chiusi a mano. Non è stato verificato se Ctrl+C in un terminale li chiude.)*
- [X] T070 Aggiornare `PROJECT_DOCUMENTATION.md`: voce di registro per l'implementazione e sezione "Stato del progetto" (fase, come avviare e testare, struttura `backend/` e `frontend/`)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: nessuna dipendenza.
- **Foundational (Phase 2)**: dipende da Setup e blocca le story del backend.
- **US1 (Phase 3)**: dipende da Foundational.
- **US2 (Phase 4)**:
  - i task frontend T042–T062 dipendono solo da Setup e possono procedere in parallelo a Phase 2–3, perché i test usano un'API simulata;
  - la verifica manuale con lo stack reale richiede US1.
- **US3 (Phase 5)**:
  - T063–T065 dipendono da Setup;
  - T066 richiede che esistano test backend e frontend (Phase 2–4).
- **Polish (Phase 6)**: dipende da tutte le story.

### Within Each User Story

- Ogni coppia Red → Green + Refactor è sequenziale; non si apre un nuovo Red con la suite rossa.
- **Infrastructure prima dell'Api** (T024–T031 prima di T032–T040), perché l'Api registra `AddInfrastructure`.
- **Frontend dal basso:** client API, poi testi, poi componenti, poi `App`, poi end-to-end.

### Parallel Opportunities

- **Setup:** T002–T005 e T009–T013 sono file diversi senza dipendenze reciproche.
- **Backend e frontend:** dopo il Setup, Phase 2–3 (backend) e Phase 4 (frontend) sono indipendenti.
- **Dentro US2:** T042, T048 e T054 partono in parallelo (file di test diversi); i loro Green sono indipendenti.
- **US3:** T063 può partire subito dopo il Setup.

---

## Parallel Example: User Story 2

```text
Task: "T042 [Red] fetchSystemStatus.test.ts: operational quando healthy"
Task: "T048 [Red] systemStatusMessages.test.ts: testi per kind"
Task: "T054 [Red] Disclaimer.test.tsx: testo del disclaimer"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 (Setup) e Phase 2 (Foundational).
2. Phase 3 (US1): health check del database ed endpoint `/api/health`.
3. **Fermarsi e validare** con [quickstart.md](./quickstart.md), scenari 1–3.

### Incremental Delivery

1. Setup + Foundational: host pronto.
2. US1: ambiente avviabile e stato verificabile (MVP).
3. US2: pagina iniziale accessibile.
4. US3: comando unico dei test e guardia dell'architettura.
5. Polish: README, refactor finale, validazione completa, registro.

---

## Notes

- Ogni task di codice segue red → green → refactor; Probity lo verifica sulla trascrizione, quindi i test vanno **eseguiti davvero** e il loro esito letto.
- Un test che passa subito non è un Red: se capita, registrarlo come test di caratterizzazione e passare al comportamento successivo, senza scrivere codice di produzione.
- Segnare `[x]` ogni task completato in questo file durante `/speckit-implement`.
- Nessun commit senza richiesta esplicita dell'utente.

# Implementation Plan: Scheletro del progetto (backend, frontend e database)

**Branch**: `001-project-skeleton` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

La feature crea lo scheletro funzionante dell'applicazione:

- **Database:** PostgreSQL in un container, avviato da Docker Compose.
- **Backend:** .NET 10 a quattro layer (Api, Application, Domain, Infrastructure). Espone `GET /api/health`, che verifica il database con un timeout di 3 s e risponde con un DTO e codice 200 o 503. Gli errori sono in formato ProblemDetails; il contratto è in OpenAPI con interfaccia Scalar in sviluppo.
- **Frontend:** React + Vite + TypeScript. Una pagina iniziale accessibile mostra il nome dell'app, il disclaimer e lo stato del servizio a parole, letto dal backend tramite il proxy di Vite.
- **Comandi:** dalla radice, `npm run dev` avvia tutto; `npm test` esegue i test backend (xUnit, WebApplicationFactory, Testcontainers, ArchUnitNET) e frontend (Vitest, Playwright con axe).

Le decisioni e le alternative sono in [research.md](./research.md).

## Technical Context

**Language/Version**: C# su .NET 10 (SDK 10.0.4xx, LTS); TypeScript 6.0 (`strict`) su Node ≥ 22

**Primary Dependencies**:
- **Backend:** ASP.NET Core 10 (controller, ProblemDetails, health check), `Microsoft.AspNetCore.OpenApi` 10.0.x, `Scalar.AspNetCore` 3.x, `Npgsql.DependencyInjection` 10.x.
- **Frontend:** React 19.3, Vite 8, `@vitejs/plugin-react` 6.
- **Radice:** `concurrently` 10.

**Storage**: PostgreSQL 18 (`postgres:18-alpine`) via Docker Compose. Nessuno schema applicativo in questa feature: EF Core e le migrazioni arrivano con la prima entità (R4).

**Testing**:
- **Backend:** xUnit v3, `Microsoft.AspNetCore.Mvc.Testing`, `Testcontainers.PostgreSql` 4.x, `TngTech.ArchUnitNET.xUnitV3`, `Microsoft.Extensions.TimeProvider.Testing`.
- **Frontend:** Vitest 5 + jsdom + Testing Library; Playwright 1.66 + `@axe-core/playwright`.

**Target Platform**: sviluppo locale su Windows, macOS o Linux con Docker; browser moderni (desktop e mobile)

**Project Type**: applicazione web (backend REST + frontend SPA) in monorepo

**Performance Goals**:
- `GET /api/health` risponde in meno di 500 ms con il database raggiungibile ed entro circa 3 s con il database irraggiungibile.
- Stato visibile in pagina entro 3 s (SC-002).
- Pagina iniziale con LCP ≤ 2,5 s, INP ≤ 200 ms (in laboratorio: TBT ≤ 200 ms) e CLS ≤ 0,1 nella build di produzione (SC-008).

**Constraints**:
- Nessuna scrittura di file da shell e niente scaffolding (`dotnet new`, `npm create`): tutti i file si scrivono con `Write`/`Edit`.
- TDD imposto da Probity sui file di codice.
- Nessun segreto versionato.
- WCAG 2.1 AA, usabile da 360 px.
- Suite completa in meno di 5 minuti (SC-005).

**Scale/Scope**: 1 endpoint, 1 pagina, 3 componenti in esecuzione (db, api, web). Nessun dato di dominio.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Esito | Come il piano lo rispetta |
|---|---|---|
| I. TDD | ✅ | Ogni comportamento (health check del database, endpoint, mapping del DTO, errori 404, pagina, messaggi di stato, timeout) nasce da un test che prima fallisce. I file di configurazione (`.csproj`, `.slnx`, `*.config.ts`, `compose.yaml`, JSON) non hanno comportamento e precedono i test. `Program.cs` è guidato dai test di integrazione HTTP. Vedi "Ordine di lavoro e TDD". |
| II. Clean Code | ✅ | Refactor a ogni ciclo; costanti con nome per timeout, nomi dei componenti e testi dell'interfaccia; un concetto per test. |
| III. SDD e tracciabilità | ✅ | Spec, piano e (prossimo) `tasks.md` prima del codice; voce in `PROJECT_DOCUMENTATION.md` a ogni passo. |
| IV. Niente file dalla shell | ✅ | Progetti, configurazioni e codice scritti con `Write`. La shell serve solo per `dotnet add package`, `npm install`, `npx playwright install`, build, test, git, `docker compose`. Nessuna migrazione EF in questa feature. |
| V. Dati affidabili | ✅ | Il disclaimer dimostrativo è visibile (FR-010). Nessun bollettino né dato di esempio presentato come reale. |
| VI. Qualità da portfolio | ✅ | Test axe in Playwright; stato espresso a parole; layout da 360 px; Lighthouse sulla build di produzione (quickstart). |
| VII. Architettura DDD a layer | ✅ con nota | Quattro progetti, uno per layer, con dipendenze verso il Domain; test di architettura ArchUnitNET. Il controller usa solo astrazioni del framework; Infrastructure compare solo in `Program`. **Nota:** il tempo è iniettato con `TimeProvider` (BCL) invece di una porta `IClock` personalizzata (R6), come confermato dall'utente il 2026-12-21. Rispetta la regola ("tempo iniettato, nessuna lettura diretta dell'orologio"). |
| Stack tecnologico | ✅ | Tutte le scelte rientrano nella tabella. Strumenti di supporto aggiunti: Scalar, ArchUnitNET, `concurrently`, ESLint, axe. Docker Compose serve solo per l'ambiente locale. |

**Esito gate pre-Phase 0:** superato. **Esito gate post-Phase 1:** superato. Data model, contratti e quickstart non introducono dipendenze o layer nuovi; resta la nota su `TimeProvider`, confermata dall'utente.

## Ordine di lavoro e TDD

Probity applica `enforceTdd` ai file di codice (`.cs`, `.ts`, `.tsx`, `.css`, `.html`…), tranne i `*.config.*`. Per questo i task di `/speckit-tasks` seguiranno quest'ordine:

1. **Configurazione senza comportamento**, scritta con `Write`:
   - `.slnx`, `global.json`, `Directory.*.props`, `.csproj`;
   - `appsettings*.json`, `launchSettings.json`;
   - `compose.yaml`, `.env.example`;
   - `package.json`, `tsconfig*.json`, `vite.config.ts`, `eslint.config.js`, `playwright.config.ts`;
   - `.gitignore`, `.editorconfig`.
   
   Si verifica che build e test partano: sono vuoti ma verdi.
2. **Backend, un comportamento per ciclo red → green → refactor**:
   - **Infrastructure:** `DatabaseHealthCheck` sano con il database raggiungibile, non sano con il database irraggiungibile, entro il timeout.
   - **Api:**
     1. `GET /api/health` → 200 + `healthy`, con il componente `database`;
     2. 503 + `unhealthy` con il database irraggiungibile;
     3. `checkedAt` uguale all'istante del `TimeProvider`;
     4. 404 → `application/problem+json`;
     5. documento OpenAPI disponibile in Development.
   - **Architettura:** una regola per test.
3. **Frontend, un comportamento per ciclo**:
   - **Client API:** `fetchSystemStatus` interpreta 200 e 503, e tratta come "non disponibile" timeout, errore di rete e risposta non valida.
   - **Messaggi:** la traduzione dello stato in testo.
   - **Componente `SystemStatus`:** gli stati in attesa, operativo, con problemi e non disponibile.
   - **`App`:** nome, disclaimer, stato.
4. **End-to-end:** Playwright con API simulata (`page.route`): operativo, non disponibile, 360 px, controllo axe.
5. **Documentazione:** `README.md` (prerequisiti, `npm run dev`, `npm test`, indirizzi) e voce di registro.

## Project Structure

### Documentation (this feature)

```text
specs/001-project-skeleton/
├── plan.md              # questo file
├── research.md          # decisioni tecniche (Phase 0)
├── data-model.md        # stato del sistema (Phase 1)
├── quickstart.md        # guida di verifica end-to-end (Phase 1)
├── contracts/
│   ├── openapi.yaml     # contratto di GET /api/health ed errori
│   └── ui-home.md       # contratto della pagina iniziale (testi, ruoli, stati)
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
package.json                 # script radice: dev, test, lint (+ Probity già presente)
compose.yaml                 # servizio db (PostgreSQL 18)
.env.example                 # override documentati (porta e password del db)
README.md                    # prerequisiti, avvio, test

backend/
├── Valanghe.slnx
├── global.json
├── Directory.Build.props
├── Directory.Packages.props
├── src/
│   ├── Valanghe.Api/
│   │   ├── Controllers/HealthController.cs
│   │   ├── Dtos/HealthReportDto.cs, HealthComponentDto.cs
│   │   ├── Program.cs
│   │   ├── Properties/launchSettings.json
│   │   └── appsettings.json, appsettings.Development.json
│   ├── Valanghe.Application/        # vuoto (solo .csproj) fino alla prima feature di dominio
│   ├── Valanghe.Domain/             # vuoto (solo .csproj)
│   └── Valanghe.Infrastructure/
│       ├── DependencyInjection.cs   # AddInfrastructure(configuration)
│       └── Persistence/DatabaseHealthCheck.cs
└── tests/
    ├── Valanghe.Api.Tests/          # HTTP + Testcontainers
    ├── Valanghe.Infrastructure.Tests/
    └── Valanghe.ArchitectureTests/

frontend/
├── package.json, tsconfig.json, tsconfig.app.json, tsconfig.node.json
├── vite.config.ts                   # proxy /api, configurazione Vitest
├── eslint.config.js, playwright.config.ts, index.html
├── src/
│   ├── main.tsx
│   ├── app/App.tsx, App.test.tsx, app.css
│   ├── shared/ui/Disclaimer.tsx (+ test)
│   └── features/system-status/
│       ├── api/fetchSystemStatus.ts (+ test)
│       ├── systemStatusMessages.ts (+ test)
│       └── SystemStatus.tsx (+ test)
└── e2e/home.spec.ts
```

**Structure Decision**: monorepo con `backend/` (soluzione .NET a layer, un progetto per layer come da Principio VII) e `frontend/` (SPA organizzata per feature), coordinati da script npm alla radice. I progetti `Valanghe.Domain.Tests` e `Valanghe.Application.Tests` si aggiungono con il primo codice di quei layer (R1).

## Complexity Tracking

Nessuna violazione della constitution da giustificare. Le deviazioni minori sono documentate in research.md:

- `TimeProvider` al posto di `IClock` (R6);
- EF Core rinviato alla prima entità (R4);
- progetti di test di Domain e Application rinviati al primo codice di quei layer (R1), come confermato dall'utente il 2026-12-21.

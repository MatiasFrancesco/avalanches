# Research: Scheletro del progetto (001-project-skeleton)

**Data:** 2026-12-21 · **Spec:** [spec.md](./spec.md) · **Piano:** [plan.md](./plan.md)

Le versioni sono state verificate il 2026-12-21 sui registri npm e NuGet. Lo stack di base (.NET 10, PostgreSQL, React + Vite + TypeScript, xUnit, Testcontainers, Vitest, Playwright) è fissato dalla constitution e qui non viene rimesso in discussione: si decidono solo i dettagli.

---

## R1. Struttura della soluzione backend

- **Decisione:** soluzione `backend/Valanghe.slnx` con quattro progetti in `backend/src/` (`Valanghe.Api`, `Valanghe.Application`, `Valanghe.Domain`, `Valanghe.Infrastructure`) e i progetti di test in `backend/tests/`. Impostazioni comuni in `Directory.Build.props` (`net10.0`, `Nullable` e `ImplicitUsings` attivi, `TreatWarningsAsErrors`, `AnalysisLevel` `latest-recommended`). Versioni dei pacchetti centralizzate in `Directory.Packages.props`. `global.json` fissa l'SDK 10.0.4xx con `rollForward: latestFeature`.
- **Motivazione:** rispecchia 1:1 i layer del Principio VII. I riferimenti tra progetti rendono le dipendenze vietate impossibili da compilare, e i test di architettura (R7) le verificano anche a livello di tipi. Le versioni centralizzate evitano disallineamenti tra i progetti.
- **Alternative scartate:** un solo progetto con cartelle per layer (i confini dipenderebbero solo dalla disciplina); `.sln` classico (`.slnx` è il formato predefinito di .NET 10, più leggibile).
- **Nota YAGNI:** `Valanghe.Domain` e `Valanghe.Application` nascono vuoti, solo con il `.csproj`. I loro progetti di test (`Valanghe.Domain.Tests`, `Valanghe.Application.Tests`) si creano con il primo codice di quei layer, nella prima feature sui bollettini: un progetto di test senza test non verifica niente. **Confermato dall'utente (2026-12-21):** è l'interpretazione adottata della regola "un progetto di test per layer" della constitution. Ogni layer con codice ha il suo progetto di test, e la feature che introduce il primo codice di un layer ne crea anche il progetto di test.

## R2. Controllo di stato del backend

- **Decisione:** endpoint `GET /api/health` servito da `HealthController` (Api), che interroga il `HealthCheckService` di ASP.NET Core e restituisce un DTO (`HealthReportDto`).
  - **HTTP 200** con stato `healthy` (o `degraded`); **HTTP 503** con stato `unhealthy`. Il corpo è sempre presente, così il frontend può mostrare quale componente non va.
  - Il corpo contiene lo stato complessivo, l'istante della verifica (UTC, ISO 8601) e l'elenco dei componenti (oggi solo `database`). Niente versioni interne, stringhe di connessione né messaggi di eccezione.
- **Motivazione:** la constitution impone i controller. Il framework dei health check è lo standard .NET e gestisce timeout ed esecuzione dei check; il controller fa solo la traduzione verso un DTO documentato in OpenAPI (FR-005, FR-008). Il 503 è la convenzione che strumenti e orchestratori si aspettano.
- **Alternative scartate:** `MapHealthChecks` con response writer personalizzato (fuori dai controller, meno visibile in OpenAPI); restituire sempre 200 (nasconderebbe il guasto ai sistemi di monitoraggio).

## R3. Verifica del database

- **Decisione:** `DatabaseHealthCheck` (implementa `IHealthCheck`) in `Valanghe.Infrastructure/Persistence/`. Apre una connessione dal `NpgsqlDataSource` ed esegue `SELECT 1`. È registrato da `AddInfrastructure()` con nome `database` e **timeout di 3 s**. Connection string `ConnectionStrings:Valanghe`. Pacchetto `Npgsql.DependencyInjection` 10.x.
- **Motivazione:** sono poche righe, testabili con Testcontainers (FR-017). Il timeout di 3 s garantisce la risposta del backend anche con il database irraggiungibile (FR-006, SC-003). Il check vive in Infrastructure perché conosce il database; l'Api non vede Npgsql.
- **Alternative scartate:**
  - `AspNetCore.HealthChecks.NpgSql` (Xabaril): l'ultima versione è la 9.0.0, indietro rispetto a Npgsql 10. Una dipendenza esterna per una query di una riga non conviene.
  - `AddDbContextCheck` di EF Core: richiede un `DbContext`, che oggi non serve (R4).

## R4. EF Core e migrazioni

- **Decisione:** in questa feature **niente EF Core, `DbContext` né migrazioni**. Il database `valanghe` viene creato dal container PostgreSQL al primo avvio (variabili `POSTGRES_DB`/`POSTGRES_USER`/`POSTGRES_PASSWORD`), quindi senza passi manuali (FR-002).
- **Motivazione:** non esistono entità da persistere. Un `DbContext` vuoto e una migrazione vuota sarebbero codice speculativo (YAGNI). EF Core resta lo strumento fissato dalla constitution e arriva con la prima entità, insieme alla prima migrazione e ai relativi test di integrazione.
- **Alternative scartate:** `DbContext` vuoto con migrazione iniziale vuota (aggiunge codice e test senza comportamento).

## R5. Errori e contratto API

- **Decisione:** `AddProblemDetails()` + `UseExceptionHandler()` + `UseStatusCodePages()`: eccezioni e 404 rispondono `application/problem+json` (RFC 9457) (FR-007). OpenAPI con `Microsoft.AspNetCore.OpenApi` 10.0.x (`MapOpenApi()` solo in Development) e interfaccia interattiva **Scalar** (`Scalar.AspNetCore` 3.x, su `/scalar`, solo in Development) (FR-008).
- **Motivazione:** ProblemDetails e OpenAPI sono fissati dalla constitution. Il generatore OpenAPI integrato in .NET 10 sostituisce Swashbuckle; Scalar è l'interfaccia di riferimento nei template .NET recenti.
- **Alternative scartate:** Swashbuckle (non più incluso nei template dal .NET 9); NSwag (più pesante, la generazione di client non serve).

## R6. Tempo iniettato

- **Decisione:** l'istante della verifica (`checkedAt`) si legge da **`TimeProvider`** (BCL), registrato come singleton (`TimeProvider.System`). Nei test si usa `FakeTimeProvider` (`Microsoft.Extensions.TimeProvider.Testing`).
- **Motivazione:** il Principio VII chiede il tempo iniettato. `TimeProvider` è l'astrazione standard di .NET dalla versione 8, già usata dal framework (timeout, cache, health check); una seconda astrazione `IClock` sarebbe duplicata. Se in futuro Application vorrà una porta propria, `IClock` potrà avvolgere `TimeProvider`.
- **Alternative scartate:** porta `IClock` personalizzata già ora (nessun caso d'uso in Application la richiede); `DateTime.UtcNow` (vietato dalla constitution).
- **Confermato dall'utente (2026-12-21):** `TimeProvider` è l'astrazione del tempo per tutto il backend. La constitution cita `IClock` solo come esempio di porta; `TimeProvider` ne rispetta la regola (tempo iniettato, nessuna lettura diretta dell'orologio).

## R7. Test di architettura

- **Decisione:** progetto `Valanghe.ArchitectureTests` con **ArchUnitNET** (`TngTech.ArchUnitNET.xUnitV3` 0.13.x). Le regole del Principio VII sono espresse come test:
  - Domain non dipende da Application, Infrastructure, Api, `Microsoft.AspNetCore.*`, `Microsoft.EntityFrameworkCore.*`, `Npgsql.*`;
  - Application non dipende da Infrastructure, Api, ASP.NET Core, EF Core, Npgsql;
  - Infrastructure non dipende da Api;
  - Controllers dell'Api non dipendono da Infrastructure (Infrastructure è ammessa solo in `Program`).
- **Motivazione:** ArchUnitNET è mantenuto attivamente e ha un pacchetto per xUnit v3. NetArchTest.Rules è fermo alla 1.3.2. I test falliscono indicando la regola violata (FR-015, SC-006).
- **Capacità di fallire:** finché Domain e Application sono vuoti, i test di guardia sugli assembly reali passano senza esaminare tipi. Per questo ogni regola (in `LayerRules`, parametrica sul namespace) ha anche un **test di rilevamento**, che la applica a tipi di prova scritti nel progetto di test (`Samples/`) e deve trovare la violazione. Non servono violazioni temporanee nel codice di produzione, che il Principio I vieta e Probity blocca.

## R8. Test del backend

- **Decisione:**
  - **xUnit v3** (`xunit.v3` 4.x) su **Microsoft Testing Platform** (MTP), con le asserzioni di xUnit e nessuna libreria di asserzioni aggiuntiva.
    - **Aggiornato in implementazione (2026-12-21):** con l'SDK .NET 10, `dotnet test` non supporta più VSTest per i progetti MTP. `backend/global.json` attiva quindi `"test": { "runner": "Microsoft.Testing.Platform" }`, e i pacchetti `xunit.runner.visualstudio` e `Microsoft.NET.Test.Sdk` sono stati rimossi.
    - I comandi diventano `dotnet test --solution Valanghe.slnx` e `dotnet test --project <progetto>`, eseguiti dentro `backend/` perché lì si trova il `global.json`.
  - **`Valanghe.Api.Tests`:** test di integrazione HTTP con `WebApplicationFactory` (`Microsoft.AspNetCore.Mvc.Testing` 10.0.x) su PostgreSQL reale (`Testcontainers.PostgreSql` 4.x, immagine `postgres:18-alpine`), con un container condiviso per collezione di test.
  - **`Valanghe.Infrastructure.Tests`:** `DatabaseHealthCheck` contro il container (raggiungibile) e contro un indirizzo chiuso (non raggiungibile, deterministico e veloce, senza fermare container).
- **Motivazione:** stack fissato dalla constitution; un container condiviso tiene la suite sotto i 5 minuti (SC-005).
- **Prerequisito:** Docker in esecuzione anche per i test.

## R9. Frontend

- **Decisione:**
  - **Runtime e build:** React 19.3, Vite 8, `@vitejs/plugin-react` 6, **TypeScript 6.0** (`strict`).
  - **Test unitari e di componente:** Vitest 5 + jsdom + Testing Library (`react`, `dom`, `jest-dom`, `user-event`).
  - **Test end-to-end:** Playwright 1.66 + `@axe-core/playwright`.
  - **Lint:** ESLint 10 + `typescript-eslint` + `eslint-plugin-react-hooks`.
  - **Organizzazione per feature:** `src/features/system-status/`, con `src/app/` per la composizione della pagina.
  - **Dati:** `fetch` nativo, senza librerie di data fetching. Timeout di 5 s con `AbortController` + `setTimeout`, che i timer simulati di Vitest controllano in modo deterministico; `AbortSignal.timeout` è scartato perché nativo e non controllabile nei test.
  - **Comportamento:** lo stato si legge all'apertura della pagina, senza polling; le chiamate passano dal proxy di Vite su `/api`, quindi non serve CORS.
- **Motivazione:**
  - TypeScript 7 (compilatore nativo) è già uscito, ma `typescript-eslint` 8.76 supporta solo `<6.1`: la 6.0 è l'ultima versione compatibile con il linter.
  - Una sola chiamata all'apertura non giustifica TanStack Query o MSW (YAGNI).
  - Il timeout di 5 s rispetta SC-004 (messaggio entro 10 s).
  - Il proxy evita configurazioni CORS solo per lo sviluppo; FR-009 è soddisfatto dal proxy.
- **Alternative scartate:**
  - TypeScript 7: incompatibile con il linter.
  - TanStack Query: superfluo per una sola chiamata.
  - CORS sul backend: serve solo senza proxy, cioè in un deploy che è fuori scope.
  - Polling periodico: la spec chiede lo stato all'apertura.

## R10. Avvio con un comando

- **Decisione:** `package.json` alla radice con script npm:
  - `npm run dev`: `docker compose up -d --wait db`, poi `concurrently` avvia `dotnet watch` (Api, porta 5080) e Vite (porta 5173, `strictPort`).
  - `npm test`: test backend (`dotnet test`), test unitari frontend, test end-to-end Playwright. Termina con codice di errore se uno fallisce.
  - `npm run lint`: ESLint e build .NET con warning come errori.
  
  Il file `compose.yaml` contiene solo il servizio `db` (PostgreSQL 18, healthcheck `pg_isready`, volume nominato).
- **Motivazione:**
  - È un solo comando (FR-001) e mantiene hot reload e velocità native su Windows.
  - `--wait` aspetta che il database sia sano prima di avviare il backend.
  - Docker Compose riporta un errore esplicito se la porta è occupata da un altro container, e Vite con `strictPort` fa lo stesso (edge case "risorse occupate").
  - **Porta del database 5433 (aggiornamento in implementazione, T041):** su Windows Docker pubblica la porta anche se la occupa un processo nativo, per esempio un PostgreSQL installato come servizio, e non dà errori. Le connessioni a `localhost` arrivano però al Postgres locale, e il backend fallisce l'autenticazione. Per questo il default è 5433 invece di 5432.
  - Il `package.json` radice esiste già (Probity).
- **Alternative scartate:**
  - **Tutto in container** (immagini SDK e Node con bind mount): su Windows il file watching nei bind mount è lento e richiede polling.
  - **.NET Aspire:** orchestrazione e dashboard molto adatte a un portfolio, ma aggiungono un progetto AppHost e una tecnologia fuori dalla tabella dello stack, quindi servirebbe un emendamento. Si può riconsiderare in una feature dedicata.
  - **Script shell:** richiederebbero varianti per Bash e PowerShell.

## R11. Configurazione e segreti

- **Decisione:**
  - **Credenziali di sviluppo:** in `compose.yaml` con default sovrascrivibili (`${VALANGHE_DB_PASSWORD:-valanghe_dev}`, `${VALANGHE_DB_PORT:-5433}`).
  - **Backend:** `appsettings.Development.json` contiene la connection string locale con gli stessi default; si sovrascrive con la variabile `ConnectionStrings__Valanghe`.
  - **Override documentati:** `.env.example`, versionato. I file `.env` sono già ignorati.
- **Motivazione:**
  - Le credenziali di un database locale ed effimero non sono segreti, ma restano sovrascrivibili.
  - Nessun segreto reale è necessario né versionato (FR-003).
  - L'ambiente parte senza configurazione locale (edge case "configurazione assente").
- **Alternative scartate:** `dotnet user-secrets`. Aggiungerebbe un passo manuale al primo avvio e contraddirebbe FR-001 e SC-001.

## R12. Testi dell'interfaccia e accessibilità

- **Decisione:**
  - **Struttura:** pagina con `<header>` (nome "Valanghe"), `<main>` (stato del servizio in una regione `role="status"` con `aria-live="polite"`) e un'area per il disclaimer. Lingua `lang="it"`.
  - **Stato:** reso come testo, con un'icona decorativa (`aria-hidden`) in aggiunta, mai al posto del testo.
  - **Contrasto e layout:** contrasto ≥ 4.5:1; layout fluido con `max-width` e nessuna larghezza fissa sopra 360 px.
  - I testi esatti sono nel contratto UI ([contracts/ui-home.md](./contracts/ui-home.md)).
- **Motivazione:** soddisfa FR-010, FR-011, FR-013 e il Principio VI. `role="status"` fa annunciare il cambio di stato ai lettori di schermo.
- **Verifica:** test axe in Playwright (SC-007); Lighthouse sulla build di produzione locale per LCP, CLS e TBT (SC-008, verifica manuale descritta nel quickstart). Lighthouse in laboratorio non misura INP, che richiede interazioni reali: il TBT ≤ 200 ms ne è l'indicatore. La pagina non ha controlli interattivi, quindi l'INP effettivo è trascurabile.

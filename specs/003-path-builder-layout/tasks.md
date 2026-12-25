---

description: "Task list per la feature 003-path-builder-layout"
---

# Tasks: Nuova struttura della pagina "Costruisci il tuo percorso"

**Input**: documenti di design in `specs/003-path-builder-layout/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: **obbligatori** (constitution, Principio I). Ogni comportamento ha una coppia di task:

- **Red**: scrive **un solo** test, lo esegue e verifica che fallisca per il motivo atteso (un'asserzione, non un errore di compilazione);
- **Green + Refactor**: scrive il codice minimo, esegue la suite, poi rifattorizza secondo il Clean Code a suite verde.

Quando un task Red elenca più casi, si scrivono **uno alla volta**, ciascuno col suo ciclo Red → Green. I task **Refactor** non cambiano comportamento: suite verde prima e dopo.

**Probity**:
- I file di configurazione (`.csproj`, JSON, YAML, `*.config.ts`) si scrivono senza test. `.cs`, `.ts`, `.tsx`, `.css` e `.html` richiedono un test che fallisce prima.
- Tutti i file si scrivono con `Write`/`Edit`, mai dalla shell.
- In C#, se manca un tipo: prima si esegue il test e si legge l'errore, poi si aggiunge lo stub minimo.
- Per estrarre un helper, prima lo si usa dal chiamante, poi lo si aggiunge.
- Se Probity blocca un passo consentito, fermarsi e chiedere all'utente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: eseguibile in parallelo (file diversi, nessuna dipendenza da task incompleti)
- **[Story]**: user story di riferimento (US1, US2, US3)
- **Citazioni dei vincoli**: `data-model.md` → `Entità.campo` rimanda alla definizione canonica in [data-model.md](./data-model.md).

## Path Conventions

Web app: `backend/src/`, `backend/tests/`, `frontend/src/`, `frontend/e2e/`. Abbreviazione: `route-planner/` sta per `frontend/src/features/route-planner/`.

---

## Phase 1: Setup

**Purpose**: base di confronto e strumenti, senza comportamento

- [X] T001 Misurare le prestazioni **prima** di installare HeroUI (quickstart, scenario 8; metodo in `specs/002-route-avalanche-risk/tasks.md`, T138) e annotare in `specs/003-path-builder-layout/tasks.md` LCP, CLS, INP e peso compresso del JavaScript iniziale
  - *(Esito, 2026-12-25: mediana di 5 caricamenti, tile vere di OpenTopoMap)*

    | Rete | LCP | intervallo LCP | CLS | TBT | INP |
    |---|---|---|---|---|---|
    | 1,6 Mbps, 150 ms | 3292 ms | 1924–4548 ms | 0 | 136 ms | 80 ms |
    | 9 Mbps, 170 ms | 1676 ms | 1628–1740 ms | 0 | 68 ms | 56 ms |

    JavaScript iniziale: 74,4 KB compressi; mappa in differita: 44,7 KB; CSS: 0,3 KB + 6,6 KB. Sulla 4G lenta la misura oscilla molto: un confronto va fatto a coppie, nella stessa sessione.
- [X] T002 Installare le dipendenze del frontend elencate in plan.md ("Primary Dependencies") con `npm install`, e verificare in `frontend/package.json` che le peer dependency di HeroUI siano dichiarate
- [X] T003 Aggiungere il plugin `@tailwindcss/vite` in `frontend/vite.config.ts` e verificare che `npm --prefix frontend run build` e `npm --prefix frontend test` siano verdi

---

## Phase 2: Foundational (tema, lingua e stato del percorso)

**Purpose**: ciò che serve a tutte le storie

**⚠️ CRITICAL**: nessuna user story inizia prima della fine di questa fase

### Tema e lingua (research R1, R2)

- [X] T004 [Red] `frontend/e2e/theme.spec.ts`: la pagina usa il tema chiaro e i token di HeroUI (`--accent` definito su `html`, `data-theme="light"`)
- [X] T005 [Green + Refactor] Creare `frontend/src/app/styles.css` (import di `tailwindcss`, poi `@heroui/styles`), importarlo in `frontend/src/main.tsx` e impostare il tema in `frontend/index.html`
- [X] T006 [Red] `frontend/e2e/theme.spec.ts`: il testo su `--accent` e su `--danger` ha contrasto ≥ 4,5:1, misurato sui colori calcolati dal browser
- [X] T007 [Green + Refactor] Correggere `--accent` e `--danger` in `frontend/src/app/styles.css`
- [X] T008 [Red] `frontend/src/app/App.test.tsx`: i componenti ricevono la lingua `it-IT` anche se il browser è in un'altra lingua
- [X] T009 [Green + Refactor] Avvolgere il contenuto di `frontend/src/app/App.tsx` in `I18nProvider`

### Stato del percorso (research R9)

- [X] T010 [Red] `route-planner/useRouteAssessment.test.tsx`: un nuovo oggetto con la stessa data e le stesse coordinate non fa ripartire la valutazione e mantiene il risultato
- [X] T011 [Green + Refactor] Confrontare data e coordinate per contenuto in `route-planner/useRouteAssessment.ts`
- *(Esito di T012–T014: al posto del reducer ci sono funzioni pure in `route-planner/waypoints/waypoints.ts`, usate con `useState`; `routeDraftReducer.ts` e il suo test sono eliminati. Anche `placeWaypoint` (T073–T074) e `openRoute` (T089–T090) andranno lì.)*
- [X] T012 [Refactor] Passare da `points` a `waypoints` in `route-planner/routeDraftReducer.ts`, con i punti del percorso derivati, e adattare `route-planner/RoutePlanner.tsx`, `route-planner/routeDraftReducer.test.ts` e i chiamanti, senza cambiare ciò che si vede. Vincoli: `data-model.md` → `Waypoint.id`, `Waypoint.position`, `Waypoint.placeName`, `RouteDraft.outingDate`, `RouteDraft.waypoints`
- [X] T013 [Red] `route-planner/routeDraftReducer.test.ts`, un caso per ciclo (`data-model.md`, "Transizioni"): stato iniziale con una tappa vuota; `addPoint` riempie la prima tappa vuota; `addPoint` aggiunge in fondo se non ce ne sono; `addWaypoint` aggiunge una tappa vuota; `addWaypoint` non cambia nulla se l'ultima è vuota; `moveWaypoint` azzera `placeName`; `removeWaypoint` lascia sempre una tappa; `undoLastPoint` ignora le tappe vuote; `clear` torna a una tappa vuota
- [X] T014 [Green + Refactor] Implementare le transizioni di T013, una alla volta, in `route-planner/routeDraftReducer.ts`
- [X] T015 [P] [Red] `route-planner/waypoints/waypointLabel.test.ts`: etichetta dal nome, dalle coordinate con 5 decimali, vuota (`data-model.md`, "Etichetta")
- [X] T016 [Green + Refactor] `route-planner/waypoints/waypointLabel.ts`, spostando qui la formattazione delle coordinate di `route-planner/components/PointList.tsx`

**Checkpoint**: suite verde, pagina con la struttura di prima e tema HeroUI attivo

---

## Phase 3: User Story 1 - Costruire il percorso nella nuova struttura della pagina (Priority: P1) 🎯 MVP

**Goal**: mappa a sinistra, un solo pannello a destra, tutti i contenuti della feature 002 ancora presenti

**Independent Test**: quickstart, scenario 2: confronto con il wireframe e spunta del contratto della feature 002

### Struttura della pagina ([contratto UI](./contracts/ui-path-builder.md), research R3)

- [X] T017 [Red] [US1] `route-planner/RoutePlanner.test.tsx`, un caso per ciclo: una regione "Costruisci il tuo percorso" con titolo di livello 2 contiene, nell'ordine, tappe, data, bollettino e valutazione (legenda e "Aggiungi tappa" arrivano con T019 e T030); le sezioni hanno titoli di livello 3; i titoli al loro interno sono di livello 4
- [X] T018 [Green + Refactor] [US1] Estrarre `route-planner/PathPanel.tsx` da `route-planner/RoutePlanner.tsx`, con la mappa prima del pannello nel DOM; portare a livello 3 i titoli delle sezioni e a livello 4 quelli interni (`BulletinInfo`, `RouteEvaluation`, `EquipmentPanel`, `TitledList`, `FlaggedSegments` in `route-planner/components/`)
- [X] T019 [Red] [US1] `route-planner/RoutePlanner.test.tsx`: la legenda ha un titolo di livello 3, sta tra due `separator` e c'è anche senza percorso (FR-006); aggiornare il test che la cerca dentro la valutazione
- [X] T020 [Green + Refactor] [US1] Spostare `Legend` fuori dalla valutazione in `route-planner/PathPanel.tsx`, tra due `Separator`
- [X] T021 [Red] [US1] `frontend/e2e/layout.spec.ts`, un caso per ciclo: a 1280 × 800 la mappa è a sinistra e più larga del pannello; gli elementi di SC-001 già presenti sono tutti nella finestra ("Salva" arriva con T083); a 768 px la mappa resta più larga (FR-001)
- [X] T022 [Green + Refactor] [US1] Griglia a tutta altezza con le utility di Tailwind in `frontend/src/app/App.tsx` e `route-planner/RoutePlanner.tsx`; eliminare le regole sostituite di `route-planner/RoutePlanner.css`
- [X] T023 [Red] [US1] `frontend/e2e/layout.spec.ts`: scorrendo i contenuti del pannello a 1280 × 800, la mappa e il disclaimer non si spostano (FR-004)
- [X] T024 [Green + Refactor] [US1] Zona di scorrimento del pannello in `route-planner/PathPanel.tsx`
- [X] T025 [US1] Test di caratterizzazione in `frontend/e2e/layout.spec.ts`: a 360 px una colonna, mappa prima delle tappe, nessuno scorrimento orizzontale (FR-005); il test di CLS esistente resta verde

### Tappe e comandi

- [X] T026 [Red] [US1] `route-planner/waypoints/WaypointList.test.tsx`, un caso per ciclo: elenco "Tappe del percorso" con "Tappa {n}"; tappa vuota con "Posiziona la tappa sulla mappa"; coordinate in sola lettura; pulsanti "Sposta la tappa {n} al centro della mappa" e "Rimuovi la tappa {n}"
- [X] T027 [Green + Refactor] [US1] `route-planner/waypoints/WaypointList.tsx` e `route-planner/waypoints/WaypointField.tsx`, con `TextField` di HeroUI in sola lettura
- [X] T028 [Red] [US1] `route-planner/waypoints/WaypointList.test.tsx`: dopo la rimozione il focus va al campo della tappa successiva, altrimenti della precedente
- [X] T029 [Green + Refactor] [US1] Gestione del focus in `route-planner/waypoints/WaypointList.tsx`
- *(Esito di T030–T031: "Aggiungi tappa" sta in `WaypointList`, non in `RouteCommands`, perché porta il focus sul campo nuovo.)*
- [X] T030 [Red] [US1] `route-planner/waypoints/RouteCommands.test.tsx`: gruppo "Comandi del percorso" con i tre comandi della feature 002 e "Aggiungi tappa"
- [X] T031 [Green + Refactor] [US1] `route-planner/waypoints/RouteCommands.tsx` con `Button` di HeroUI
- [X] T032 [Red] [US1] `route-planner/RoutePlanner.test.tsx`: "Aggiungi tappa" aggiunge un campo vuoto e lo mette a fuoco; il punto successivo sulla mappa riempie quella tappa
- [X] T033 [Green + Refactor] [US1] Collegare `WaypointList` e `RouteCommands` in `route-planner/PathPanel.tsx`; eliminare `route-planner/components/PointList.tsx` e il suo test; aggiornare i nomi "Punti del percorso", "Punto {n}", "Rimuovi" e "Sposta al centro" in `route-planner/RoutePlanner.test.tsx` e `frontend/e2e/route-planner.spec.ts`
- [X] T034 [Red] [US1] `route-planner/map/RouteMap.test.tsx`: il marcatore mostra il numero della tappa contando anche quelle vuote, e una tappa vuota non ha marcatore
- [X] T035 [Green + Refactor] [US1] Passare le tappe a `route-planner/map/RouteMap.tsx`, con spostamento per `Waypoint.id`, e aggiornare `route-planner/map/RouteMap.css` e `route-planner/map/mapEventHandlers.ts`

### Componenti della feature 002 con HeroUI (FR-007)

Sono refactor: i test esistenti di ogni componente restano verdi prima e dopo, senza cambiare testi né ruoli.

- *(Esito di T036–T040: i controlli usano i componenti di HeroUI; per testi, titoli ed elenchi bastano le utility di Tailwind con i token di HeroUI, senza `Typography`. Lo stato del servizio è ora nell'intestazione.)*
- [X] T036 [P] [US1] [Refactor] `RadioGroup` in `route-planner/components/OutingDatePicker.tsx`
- [X] T037 [P] [US1] [Refactor] `Typography` e `Link` in `route-planner/components/BulletinInfo.tsx`
- [X] T038 [P] [US1] [Refactor] `Button` e testi in `route-planner/components/FlaggedSegments.tsx`
- [X] T039 [P] [US1] [Refactor] Testi e liste in `route-planner/components/RouteSummary.tsx`, `AssessmentStatus.tsx`, `AssessmentNotes.tsx`, `UnavailableSegments.tsx`, `EquipmentPanel.tsx`, `TitledList.tsx` e `Legend.tsx`
- [X] T040 [P] [US1] [Refactor] Intestazione e stato in `frontend/src/app/App.tsx` e `frontend/src/features/system-status/SystemStatus.tsx`; `Alert` in `frontend/src/shared/ui/Disclaimer.tsx`

### Verifica della storia

- [X] T041 [Red] [US1] `frontend/e2e/theme.spec.ts`: nessun `button`, `input` o `a` fuori dalla mappa ha lo stile predefinito del browser (FR-007). Se passa subito, resta come test di caratterizzazione
- *(Esito: T041 passa subito. In più, campi e opzioni non scelte erano quasi invisibili: aggiunto un bordo, con il suo test.)*
- [X] T042 [Green + Refactor] [US1] Correggere i controlli rimasti in `frontend/src/`, nei componenti indicati dal test
- [X] T043 [US1] Aggiornare il flusso da sola tastiera in `frontend/e2e/route-planner.spec.ts` al nuovo ordine: mappa, tappe, data, valutazione; axe verde in `frontend/e2e/home.spec.ts` e `frontend/e2e/route-planner.spec.ts`
- [X] T044 [US1] Spuntare riga per riga il contratto `specs/002-route-avalanche-risk/contracts/ui-route-planner.md` (SC-005) e annotare l'esito qui
  - *(Esito: testi, messaggi, livelli, tratti, dati mancanti, attrezzatura e attribuzioni invariati e coperti dai test. Cambia solo ciò che il nuovo contratto prevede: elenco e nomi delle tappe, posizione della legenda, livelli dei titoli, ordine della tastiera. Non rispettato, come già prima: LCP ≤ 2,5 s con la 4G lenta.)*
- [X] T045 [US1] Rimisurare le prestazioni (quickstart, scenario 8) e annotarle in `specs/003-path-builder-layout/tasks.md` accanto a T001
  - *(Esito, 2026-12-25: mediana di 5 caricamenti)*

    | Rete | Momento | LCP | CLS | TBT | INP |
    |---|---|---|---|---|---|
    | 1,6 Mbps, 150 ms | con HeroUI, prima di T047 | 3800 ms | 0 | 230 ms | 96 ms |
    | 1,6 Mbps, 150 ms | dopo T047 | **3668 ms** (3628–3860) | 0 | 237 ms | 120 ms |
    | 9 Mbps, 170 ms | con HeroUI, prima di T047 | 1776 ms | 0 | 243 ms | 96 ms |
    | 9 Mbps, 170 ms | dopo T047 | 1760 ms | 0 | 226 ms | 96 ms |

    Pesi compressi: JavaScript iniziale 118,8 KB (era 74,4); mappa 45,2 KB; CSS 8,7 KB (44,1 con gli stili di tutti i componenti).
- [X] T046 [Red] [US1] `frontend/e2e/loading.spec.ts`: il codice della mappa parte senza aspettare le risposte dell'API e la pagina dichiara `preconnect` verso le tile (research R10)
- [X] T047 [Green + Refactor] [US1] Anticipare l'import della mappa in `route-planner/RoutePlanner.tsx` e aggiungere `preconnect` in `frontend/index.html`; rimisurare. Se LCP con la 4G lenta supera 3,2 s, **fermarsi e decidere con l'utente**
  - *(Esito, 2026-12-25: `preconnect`, precaricamento del codice della mappa (in `frontend/vite.config.ts`) e stili dei soli componenti usati sono fatti, ma LCP con la 4G lenta è 3668 ms, sopra i 3,2 s. L'utente ha accettato la deroga: il limite diventa 3,7 s, vedi SC-007.)*

**Checkpoint**: US1 completa e consegnabile da sola

---

## Phase 4: User Story 2 - Indicare una tappa con indirizzo o coordinate (Priority: P2)

**Goal**: ogni tappa si posiziona scrivendo un luogo, un indirizzo o una coppia di coordinate

**Independent Test**: quickstart, scenari 3, 4 e 5

### Backend: Domain e Application (research R6)

- [X] T048 [P] [Red] [US2] `backend/tests/Valanghe.Domain.Tests/Routes/PlaceQueryTests.cs`, un caso per ciclo: spazi esterni rimossi; testo troppo corto; testo troppo lungo, con i rispettivi codici
- [X] T049 [Green + Refactor] [US2] `backend/src/Valanghe.Domain/Routes/PlaceQuery.cs` e `PlaceQueryValidationException.cs`. Vincolo: `data-model.md` → `PlaceQuery.Text`
- [X] T050 [P] [Red] [US2] `backend/tests/Valanghe.Domain.Tests/Routes/PlaceTests.cs`: un luogo senza nome non si può costruire
- [X] T051 [Green + Refactor] [US2] `backend/src/Valanghe.Domain/Routes/Place.cs`. Vincoli: `data-model.md` → `Place.Name`, `Place.Detail`, `Place.Position`
- [X] T052 [Red] [US2] `backend/tests/Valanghe.Application.Tests/Routes/PlaceSearchServiceTests.cs`, con `FakePlaceFinder.cs`: il servizio cerca con il testo ripulito e restituisce i luoghi nell'ordine ricevuto; un testo non valido non interroga la fonte
- [X] T053 [Green + Refactor] [US2] `backend/src/Valanghe.Application/Routes/IPlaceFinder.cs`, `PlaceSearchService.cs` e `PlaceSearchUnavailableException.cs`

### Backend: Geoapify (research R4, R5)

- [X] T054 [US2] Aggiungere la sezione `Sources:Geoapify` (`BaseUrl`, `ApiKey` vuota, `Language`, `ResultLimit`, area di precedenza) in `backend/src/Valanghe.Api/appsettings.json` e `UserSecretsId` in `backend/src/Valanghe.Api/Valanghe.Api.csproj`
- [X] T055 [Red] [US2] `backend/tests/Valanghe.Infrastructure.Tests/Sources/Geoapify/GeoapifyPlaceFinderTests.cs`, un caso per ciclo, con `StubHttpMessageHandler` e fixture scritte a mano: la richiesta ha i parametri di research R4; i risultati diventano `Place` (`data-model.md`, "Traduzione da Geoapify"); `address_line1` quando manca `name`; risultato senza nome o con coordinate non valide scartato; nessun risultato dà un elenco vuoto
- [X] T056 [Green + Refactor] [US2] `backend/src/Valanghe.Infrastructure/Sources/Geoapify/GeoapifyPlaceFinder.cs`, `GeoapifyDocument.cs` e `GeoapifyOptions.cs`
- [X] T057 [Red] [US2] `GeoapifyPlaceFinderTests.cs`, un caso per ciclo: chiave assente (senza chiamata HTTP), servizio irraggiungibile, timeout, stato non riuscito, JSON non valido lanciano `PlaceSearchUnavailableException`; il messaggio non contiene la chiave
- [X] T058 [Green + Refactor] [US2] Gestione degli errori in `backend/src/Valanghe.Infrastructure/Sources/Geoapify/GeoapifyPlaceFinder.cs`
- [X] T059 [Red] [US2] `backend/tests/Valanghe.Infrastructure.Tests/DependencyInjectionTests.cs`: `IPlaceFinder` si risolve con le opzioni configurate; dopo una ricerca nessun log contiene la chiave (research R5)
- [X] T060 [Green + Refactor] [US2] `AddPlaces` in `backend/src/Valanghe.Infrastructure/DependencyInjection.cs`

### Backend: Api ([contracts/openapi.yaml](./contracts/openapi.yaml))

- [X] T061 [Red] [US2] `backend/tests/Valanghe.Api.Tests/Outings/PlacesEndpointTests.cs`, un caso per ciclo, con `IPlaceFinder` finto: 200 con i luoghi; 200 con elenco vuoto; 400 per testo corto, lungo o assente; 503 `place-search-unavailable`
- [X] T062 [Green + Refactor] [US2] `backend/src/Valanghe.Api/Controllers/PlacesController.cs`, `Dtos/PlacesDto.cs`, `Dtos/PlaceDto.cs`, gestori in `ErrorHandling/` (estraendo la parte comune con `RouteValidationExceptionHandler.cs`) e registrazioni in `Program.cs`; la causa del 503 va nei log
- [X] T063 [Red] [US2] `backend/tests/Valanghe.Api.Tests/OpenApi/OpenApiDocumentTests.cs`: il documento descrive `/api/places` con 200, 400 e 503 come nel contratto
- [X] T064 [Green + Refactor] [US2] Metadati di risposta in `backend/src/Valanghe.Api/Controllers/PlacesController.cs` *(Esito: nel documento generato `text` risulta facoltativo, perché un testo assente deve arrivare al dominio e avere il codice `place-query-too-short`; il contratto resta "obbligatorio".)*

### ⛔ Punto di controllo: qualità della ricerca

- [X] T065 [US2] Con la chiave configurata **dall'utente**, eseguire quickstart, scenario 3 (21 località, una richiesta alla volta) e annotare in `specs/003-path-builder-layout/tasks.md` posizione e tempo di ciascuna. Sotto 19 su 21 **fermarsi e decidere con l'utente**. Senza chiave si può proseguire solo con T066–T072, che non costruiscono l'interfaccia; poi ci si ferma, oppure si passa alla US3
  - *(Esito, 2026-12-25: **19 su 21**, la soglia esatta (SC-003). Le 19 trovate sono tutte al primo posto. Tempo della sola API, senza i 300 ms di attesa dopo l'ultima battuta.)*

    | Località | Posizione | Tempo |
    |---|---|---|
    | Santa Cristina Valgardena | 1 | 0,64 s |
    | Solda | **assente** (solo luoghi esteri) | 0,68 s |
    | Obergurgl | 1 | 0,26 s |
    | Sankt Anton am Arlberg | 1 | 0,36 s |
    | Corvara in Badia | 1 | 0,33 s |
    | Ortisei | 1 | 0,31 s |
    | Madonna di Campiglio | 1 | 0,31 s |
    | Passo Gardena | 1 | 1,05 s |
    | Passo Giovo | 1 | 0,48 s |
    | Passo Rolle | 1 | 0,67 s |
    | Kühtaisattel | **assente** (nessun risultato) | 0,43 s |
    | Timmelsjoch | 1 (Passo Rombo) | 0,39 s |
    | Passo Sella | 1 | 0,89 s |
    | Passo Pordoi | 1 | 0,46 s |
    | Rifugio Puez | 1 | 0,69 s |
    | Rifugio Tuckett | 1 | 0,61 s |
    | Franz-Senn-Hütte | 1 | 0,90 s |
    | Rifugio Roda di Vael | 1 | 0,53 s |
    | Rifugio Mandrone | 1 | 0,43 s |
    | Rifugio Boè | 1 | 1,78 s (ripetuta: 2,13 e 1,77 s) |
    | Rifugio Città di Milano | 1 | 0,79 s |

    "Rifugio Boè" supera i 2 s di SC-004, contando l'attesa; senza accento ("Rifugio Boe") impiega 0,39 s. Solda si trova con "Sulden" o "Solda Stelvio".
- [X] T066 *(Esito: nome e posizione si possono conservare, `SavedRoute.waypoints` non cambia; l'attribuzione deve restare visibile anche per un percorso riaperto, da coprire nella US3.)* [US2] Leggere le condizioni di Geoapify sulla conservazione dei risultati e annotare l'esito in `specs/003-path-builder-layout/research.md` (R4). Se il nome non si può conservare, aggiornare `SavedRoute.waypoints` in `specs/003-path-builder-layout/data-model.md` prima della US3

### Frontend: testo e ricerca (research R7)

- [X] T067 [P] [Red] [US2] `route-planner/waypoints/parseWaypointText.test.ts`, un caso per riga della tabella dei formati di research R7, più `placeText` e `tooShort` (`data-model.md`, "WaypointText")
- [X] T068 [Green + Refactor] [US2] `route-planner/waypoints/parseWaypointText.ts`
- [X] T069 [P] [Red] [US2] `route-planner/api/findPlaces.test.ts`, un caso per ciclo: luoghi trovati; elenco vuoto; ricerca non disponibile per 503 ed errore di rete
- [X] T070 [Green + Refactor] [US2] `route-planner/api/findPlaces.ts` e tipi in `route-planner/api/types.ts`
- [X] T071 [Red] [US2] `route-planner/waypoints/usePlaceSearch.test.tsx`, un caso per ciclo: parte 300 ms dopo l'ultima battuta; non parte sotto 3 caratteri né per coordinate; una nuova battuta annulla la richiesta precedente e ne ignora la risposta; espone ricerca in corso, risultati, nessun risultato, non disponibile
- [X] T072 [Green + Refactor] [US2] `route-planner/waypoints/usePlaceSearch.ts` *(Esito: "nessun risultato" è `found` con elenco vuoto, non uno stato a parte.)*

### Frontend: campo e mappa

- [X] T073 [Red] [US2] `route-planner/routeDraftReducer.test.ts`: `placeWaypoint` imposta posizione e nome della sola tappa indicata *(Esito: in `waypoints/waypoints.test.ts`, vedi T012–T014.)*
- [X] T074 [Green + Refactor] [US2] `placeWaypoint` in `route-planner/routeDraftReducer.ts` *(Esito: in `waypoints/waypoints.ts`.)*
- [X] T075 [Red] [US2] `route-planner/waypoints/WaypointField.test.tsx`, un caso per ciclo: `combobox` "Tappa {n}" con risultati (nome e dettaglio); scelta di un risultato; `Invio` su coordinate valide; ogni messaggio della tabella "Ricerca e coordinate" del contratto UI, con il campo non valido e il percorso immutato; il campo non accetta più caratteri del massimo (`data-model.md` → `PlaceQuery.Text`); `Esc` e uscita dal campo ripristinano l'etichetta; l'etichetta si aggiorna quando la tappa si sposta sulla mappa *(Esito: quest'ultimo caso è coperto da `e2e/route-planner.spec.ts`, che trascina il marcatore.)*
- [X] T076 [Green + Refactor] [US2] `ComboBox` di HeroUI in `route-planner/waypoints/WaypointField.tsx` *(Esito: i messaggi sono in `waypoints/waypointFieldError.ts`. L'elenco si apre quando arrivano i luoghi, vedi research R7.)*
- [X] T077 [Red] [US2] `route-planner/map/RouteMap.test.tsx`: la mappa inquadra i punti richiesti senza superare lo zoom massimo (FR-014)
- [X] T078 [Green + Refactor] [US2] Vista richiesta in `route-planner/map/RouteMap.tsx` *(Esito: zoom massimo 14, così attorno a un punto solo si vedono i dintorni.)*
- [X] T079 [Red] [US2] `route-planner/RoutePlanner.test.tsx`: due tappe scelte per nome fanno partire la valutazione senza toccare la mappa; il pannello mostra l'attribuzione di Geoapify e OpenStreetMap (FR-016)
- [X] T080 [Green + Refactor] [US2] Collegare `findPlaces` in `frontend/src/main.tsx`, `frontend/src/app/App.tsx`, `route-planner/RoutePlanner.tsx` e `route-planner/PathPanel.tsx`; attribuzione in `route-planner/waypoints/PlaceSearchAttribution.tsx` *(Esito: `PathPanel.tsx` non cambia, perché riceve l'elenco delle tappe già pronto; l'attribuzione è in `WaypointList.tsx`, sotto i campi, e resta sempre visibile.)*

### Verifica della storia

- [X] T081 [Red] [US2] `frontend/e2e/places.spec.ts`, con `/api/places` intercettato in `frontend/e2e/fixtures/plannerApis.ts`, un caso per ciclo: percorso di due tappe con la sola tastiera; a 360 px l'elenco dei risultati riceve il clic anche sopra la mappa; ricerca non disponibile; axe con i risultati aperti
  - *(Esito: axe ha trovato un difetto vero, corretto: il nome accessibile dell'opzione ora comprende il dettaglio. Con l'elenco aperto è esclusa la sola regola `aria-hidden-focus`: React Aria mette `aria-hidden` sul resto della pagina, che resta focalizzabile, e non si può disattivare. Un test verifica che `Tab` chiuda l'elenco prima di uscire dal campo.)*
- [X] T082 [Green + Refactor] [US2] `isolation: isolate` in `route-planner/map/RouteMap.css` (research R3) e correzioni emerse; poi quickstart, scenari 4 e 5, e misure dello scenario 8, con gli esiti annotati qui
  - *(Esito parziale, 2026-12-25: tutto eseguito, ma **LCP con la 4G lenta supera il limite di 3,7 s** (SC-007): il task resta aperto fino alla decisione dell'utente.)*
  - *Scenario 4: superato.* Con la chiave vera: "Ortisei" scelto da tastiera, `46.61, 11.70` con `Invio`, 89 tratti valutati; trascinata la tappa 2, il campo mostra le nuove coordinate; `95, 11` dà il messaggio e il percorso non cambia.
  - *Scenario 5: superato.* Chiave svuotata solo per quell'avvio: compare "La ricerca dei luoghi non è disponibile…"; coordinate, mappa e valutazione funzionano.
  - *Scenario 8*, mediana di 5 caricamenti, stesso metodo di T045:

    | Rete | LCP | intervallo LCP | CLS | TBT | INP |
    |---|---|---|---|---|---|
    | 1,6 Mbps, 150 ms | **4012 ms** | 3964–5144 ms | 0 | 428 ms | 128 ms |
    | 9 Mbps, 170 ms | 1928 ms | 1852–2024 ms | 0 | 420 ms | 104 ms |

    JavaScript iniziale: 162 KB compressi (erano 118,8): l'aumento coincide con l'arrivo del `ComboBox`. CSS: 10,5 KB.
  - *(Esito finale, 2026-12-25: **SC-007 rispettato** per LCP e CLS precaricando il tile centrale, con test in `map/initialTile.test.ts` ed `e2e/loading.spec.ts`. Misure con le tre storie, batteria al 100%, mediana di 5 caricamenti:)*

    | Rete | LCP prima | LCP dopo | CLS | INP |
    |---|---|---|---|---|
    | 1,6 Mbps, 150 ms | 4056 ms | **2640 ms** | 0 | 112 ms |
    | 9 Mbps, 170 ms | 2028 ms | **1620 ms** | 0 | 160 ms |

    INP: mediane entro i 200 ms; un singolo caricamento su 10 ha dato 232 ms e uno 208 ms. JavaScript iniziale: 165 KB compressi.

**Checkpoint**: US1 e US2 funzionano; T065 superato o decisione dell'utente registrata

---

## Phase 5: User Story 3 - Salvare il percorso (Priority: P3)

**Goal**: salvare con un nome, riaprire ed eliminare percorsi sul dispositivo

**Independent Test**: quickstart, scenario 6

### Percorsi salvati (research R8)

- [X] T083 [Red] [US3] `route-planner/PathPanel.test.tsx`: il piede mostra "Percorsi salvati" e "Salva"; con meno di due tappe posizionate "Salva" è disattivato con la sua spiegazione. In `frontend/e2e/layout.spec.ts`: "Salva" è visibile all'apertura (SC-001) e resta fermo quando il pannello scorre (FR-004) *(Esito: i casi del piede sono in `saved-routes/SavedRoutesFooter.test.tsx`.)*
- [X] T084 [Green + Refactor] [US3] `route-planner/saved-routes/SavedRoutesFooter.tsx`, collegato in `route-planner/PathPanel.tsx` *(Esito: `PathPanel` riceve il piede come `footer`; da 768 px scorre solo la parte sopra.)*
- [X] T085 [P] [Red] [US3] `route-planner/saved-routes/suggestedRouteName.test.ts`: nome da prima e ultima tappa, anche con coordinate; accorciato alla lunghezza massima
- [X] T086 [Green + Refactor] [US3] `route-planner/saved-routes/suggestedRouteName.ts`
- [X] T087 [P] [Red] [US3] `route-planner/saved-routes/savedRouteStore.test.ts`, un caso per ciclo: salva e rilegge con coordinate esatte e stesso ordine; elenco dal più recente; stesso nome con maiuscole o spazi diversi aggiorna la voce; elimina; spazio esaurito dà `failed`; voce illeggibile segnalata senza perdere le altre né eliminarla; memoria non accessibile distinta da elenco vuoto
- [X] T088 [Green + Refactor] [US3] `route-planner/saved-routes/savedRouteStore.ts`. Vincoli: `data-model.md` → `SavedRoute.name`, `SavedRoute.savedAt`, `SavedRoute.waypoints` *(Esito: i controlli su `savedAt` e sul numero minimo di tappe sono entrati prima dei loro test, aggiunti subito dopo: quei due test non sono mai stati visti fallire.)*
- [X] T089 [Red] [US3] `route-planner/routeDraftReducer.test.ts`: `openRoute` sostituisce le tappe e lascia la data *(Esito: in `waypoints/waypoints.test.ts`, funzione `replaceWaypoints`; la data è verificata in `RoutePlanner.test.tsx`.)*
- [X] T090 [Green + Refactor] [US3] `openRoute` in `route-planner/routeDraftReducer.ts` *(Esito: `replaceWaypoints` in `waypoints/waypoints.ts`.)*
- [X] T091 [P] [Red] [US3] `route-planner/saved-routes/unsavedChanges.test.ts`: nessuna modifica dopo salvataggio o apertura; modifica di posizione, ordine o etichetta; percorso senza tappe posizionate; dopo "Cancella percorso" o l'eliminazione del percorso aperto non c'è più un percorso aperto (`data-model.md`, "Modifiche non salvate") *(Esito: gli ultimi due casi sono in `RoutePlanner.test.tsx` e `SavedRoutesFooter.test.tsx`. I casi "ordine", "etichetta" e "nessuna modifica" sono test di caratterizzazione, verdi da subito.)*
- [X] T092 [Green + Refactor] [US3] `route-planner/saved-routes/unsavedChanges.ts`

### Finestre

- *(Esito di T093–T096: le finestre sono provate dal piede che le apre, in `SavedRoutesFooter.test.tsx`, invece che in due file separati. La conferma è `ConfirmationDialog.tsx`: prende il posto del contenuto della finestra già aperta, con `role="alertdialog"`, così non sono mai aperte in due.)*
- [X] T093 [Red] [US3] `route-planner/saved-routes/SaveRouteDialog.test.tsx`, un caso per ciclo: nome proposto e testo di FR-021; nome vuoto; errore di salvataggio con la finestra ancora aperta; il campo non accetta più caratteri del massimo (`data-model.md` → `SavedRoute.name`); conferma prima di sostituire un altro percorso; conferma prima di sostituire una voce illeggibile; conferma per il nome del percorso aperto prima di "Cancella percorso"; nessuna conferma per il percorso ancora aperto
- [X] T094 [Green + Refactor] [US3] `route-planner/saved-routes/SaveRouteDialog.tsx` (`Modal`, `TextField`) e `route-planner/saved-routes/ConfirmDialog.tsx` (`AlertDialog`, `Esc` annulla)
- [X] T095 [Red] [US3] `route-planner/saved-routes/SavedRoutesDialog.test.tsx`, un caso per ciclo: voci con nome, numero di tappe e data; elenco vuoto; voce illeggibile con "Elimina"; memoria non accessibile; conferma prima di eliminare; conferma prima di aprire con modifiche non salvate
- [X] T096 [Green + Refactor] [US3] `route-planner/saved-routes/SavedRoutesDialog.tsx`
- [X] T097 [Red] [US3] `route-planner/RoutePlanner.test.tsx`, un caso per ciclo: salvare mostra la conferma nel piede; aprire un percorso lo inquadra e lo valuta con la data scelta ora (FR-018)
- [X] T098 [Green + Refactor] [US3] Collegare `savedRouteStore` in `frontend/src/main.tsx`, `frontend/src/app/App.tsx` e `route-planner/RoutePlanner.tsx`, con le finestre caricate in differita (research R10)

### Verifica della storia

- [X] T099 [Red] [US3] `frontend/e2e/saved-routes.spec.ts`, un caso per ciclo: salva, ricarica la pagina e riapre con le stesse tappe; tutto con la sola tastiera, con il focus che torna al pulsante di origine; axe con ciascuna finestra aperta; nessuno scorrimento orizzontale a 360 px con la finestra aperta
- [X] T100 [Green + Refactor] [US3] Correzioni emerse nei file di `route-planner/saved-routes/`; poi quickstart, scenario 6, e misure dello scenario 8, con gli esiti annotati qui
  - *Correzione:* un nome di 80 caratteri senza spazi faceva scorrere la pagina in orizzontale a 360 px; ora va a capo.
  - *Scenario 6:* superato in tutti i passi con database, API e frontend veri (25/12/2026).
  - *Scenario 8:* da rifare con il PC in carica. A batteria (20%) la CPU era rallentata: con la 4G lenta LCP 5,9 s, contro 5,8 s della versione precedente alla storia misurata subito dopo; a 9 Mbps 3,7 s. CLS 0,024, INP 344 ms (320 ms la versione precedente). La storia quindi non peggiora in modo misurabile, ma i valori assoluti non sono confrontabili con T082 (4,0 s), che resta aperto. JavaScript iniziale 163 KB gzip (era 162).
  - *Test nel browser:* "every dialog is accessible…" è fallito una volta nella suite intera, con l'API di sviluppo attiva, senza che l'errore fosse registrato. Causa trovata e corretta in T104.

**Checkpoint**: le tre storie funzionano insieme

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T101 [P] Aggiornare `README.md`: funzioni, stack (HeroUI, Tailwind), chiave Geoapify facoltativa con il comando `dotnet user-secrets`, "Non servono segreti" corretto, variabili `Sources__Geoapify__*`, Geoapify tra le fonti dei dati
- [X] T102 [Refactor] Passata di Clean Code e regola del boy scout sui file toccati in `backend/src/` e `frontend/src/`: niente codice morto (`RoutePlanner.css`, `PointList`), nomi, funzioni piccole; suite verde *(Esito: `placedWaypoints` estratta in `waypoints.ts`, era duplicata; nessun codice morto; backend senza modifiche.)*
- [X] T103 Eseguire per intero `specs/003-path-builder-layout/quickstart.md` con lo stack reale, compreso lo scenario 7 a mano, e annotare qui l'esito di ciascuno scenario
  - *Scenario 1:* superato, vedi T104.
  - *Scenario 2:* superato a 1280, 768 e 360 px: a 1280 px tutti gli elementi di SC-001 sono visibili senza scorrere; una colonna a 360 px; nessuno scorrimento orizzontale. Il contratto 002 riga per riga è in T044 e non è stato ripetuto.
  - *Scenario 3:* non ripetuto, vale T065 (19 su 21): il backend non è cambiato.
  - *Scenario 4:* superato: valutazione pronta in 2,2 s dall'inizio della digitazione automatica; trascinamento e `95, 11` come attesi.
  - *Scenario 5:* non ripetuto, vale T082.
  - *Scenario 6:* superato in tutti i passi.
  - *Scenario 7:* superato con la sola tastiera, simulata con Playwright e non da una persona: focus mai perso e sempre visibile. All'apertura il focus va alla finestra; il campo del nome è il primo `Tab`.
  - *Scenario 8:* misure in T082.
- [X] T104 Eseguire `npm run lint`, `npm test` e `npm --prefix frontend run build` dalla radice (`package.json`), tutti con codice 0
  - *(Esito: codice 0. 281 test del backend, 278 del frontend, 36 nel browser. `npm test` è stato eseguito nelle sue tre parti separate. Al primo giro è fallito "every dialog is accessible…": attendeva `animation.finished`, che va in errore se l'animazione è annullata. Corretto il test; poi 25 ripetizioni e la suite intera verdi.)*
- [X] T105 Aggiornare `PROJECT_DOCUMENTATION.md`: voce nel registro, "Stato del progetto" (stack, struttura, dipendenze di rete) e "Da fare" sulla 4G lenta con le nuove misure

---

## Copertura dei requisiti

| Requisiti | Task |
|---|---|
| FR-001, FR-002, FR-003, FR-004, FR-005, FR-006 | T017–T025, T044, T083–T084 |
| FR-007 | T004–T007, T036–T042 |
| FR-008, FR-011, FR-012, FR-013 | T012–T014, T026–T035, T075–T076 |
| FR-009, FR-010, FR-015 | T048–T076, T079–T082 |
| FR-014 | T077–T078 |
| FR-016 | T055, T079–T080 |
| FR-017, FR-018, FR-019, FR-020, FR-021 | T083–T100 |
| FR-022 | T036–T039, T044 |
| SC-001 | T021, T083 |
| SC-002, SC-003, SC-004 | T065, T071, T082 |
| SC-005 | T044 |
| SC-006 | T025, T043, T081, T099, T103 |
| SC-007 | T001, T045–T047, T082, T100 |
| SC-008 | T087, T099 |

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup**: T001 viene prima di T002, altrimenti la base di confronto va persa.
- **Foundational**: dipende da Setup e blocca tutte le storie. Tema (T004–T009) e stato (T010–T016) sono indipendenti tra loro.
- **US1**: dipende da Foundational.
- **US2**: il backend (T048–T064) dipende solo dal codice esistente; l'interfaccia (T073–T082) dipende dal pannello di US1 e dall'esito di T065. T065 dipende da T064 e dalla **chiave dell'utente**.
- **US3**: dipende dal pannello di US1, dall'esito di T066 e dalla vista della mappa (T077–T078). Se si anticipa US3 a US2, T066 e T077–T078 si anticipano con lei; il resto di US2 non serve, perché le tappe con le sole coordinate si salvano allo stesso modo.
- **Polish**: dipende dalle storie completate.

### Within Each User Story

- Ogni coppia Red → Green + Refactor è sequenziale; non si apre un nuovo Red con la suite rossa.
- Backend: Domain → Application → Infrastructure → Api. Frontend: funzioni pure → hook → componenti → composizione → end-to-end.

### Parallel Opportunities

- **US1:** T036–T040 toccano componenti diversi.
- **US2:** T048 e T050; T067 e T069; l'intero backend T048–T064 può procedere insieme a US1.
- **US3:** T085, T087 e T091 aprono file diversi.

"In parallelo" indica assenza di dipendenze: con una sola sessione, Probity vuole comunque un ciclo alla volta.

---

## Parallel Example: User Story 2

```text
Task: "T048 [Red] PlaceQueryTests.cs: testo della ricerca"
Task: "T067 [Red] parseWaypointText.test.ts: formati delle coordinate"
Task: "T069 [Red] findPlaces.test.ts: client dell'API"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 e 2: base misurata, tema, stato con le tappe.
2. Phase 3: nuova struttura.
3. **Fermarsi e validare** con il wireframe (quickstart, scenario 2) e con le misure di T045–T047.

### Incremental Delivery

1. US1: nuova pagina, stesse capacità (MVP).
2. US2: tappe per nome e coordinate. I dubbi su Geoapify si sciolgono a T065, prima dell'interfaccia.
3. US3: percorsi salvati.
4. Polish: README, quickstart completo, registro.

---

## Notes

- Un test che passa subito non è un Red: registrarlo come test di caratterizzazione e passare oltre, senza scrivere codice di produzione.
- Nessun test usa la rete o la chiave Geoapify.
- La pagina avrà più messaggi di stato: la conferma del salvataggio usa `aria-live` senza `role="status"`, perché i test esistenti cercano un solo `status`, quello del servizio.
- Segnare `[X]` ogni task completato durante `/speckit-implement`, con un'annotazione *(Esito: …)* quando qualcosa devia dal piano.
- Una storia si chiude solo con la sua voce in `PROJECT_DOCUMENTATION.md` (T047, T082, T100), senza aspettare T105.
- Nessun commit senza richiesta esplicita dell'utente.

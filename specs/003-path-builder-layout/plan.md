# Implementation Plan: Nuova struttura della pagina "Costruisci il tuo percorso"

**Branch**: `003-path-builder-layout` | **Date**: 2026-12-25 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

La pagina prende la struttura del wireframe, in tre storie consegnabili una alla volta:

- **US1, struttura:** mappa a sinistra e un solo pannello a destra, costruiti con HeroUI v3 e Tailwind CSS 4. L'elenco dei punti diventa un elenco di tappe, anche vuote. I contenuti della feature 002 si spostano sotto la legenda senza cambiare.
- **US2, tappe per nome o coordinate:** ogni tappa è un campo con ricerca. Il backend espone `GET /api/places` e interroga Geoapify dietro una porta; le coordinate si interpretano nel browser.
- **US3, salvataggio:** i percorsi con nome si conservano in `localStorage`, si riaprono e si eliminano da una finestra.

La valutazione del rischio non cambia. Decisioni e alternative in [research.md](./research.md).

## Technical Context

**Language/Version**: C# su .NET 10; TypeScript 6.0 (`strict`) su Node ≥ 22

**Primary Dependencies**:
- **Frontend (nuove):** `@heroui/react` e `@heroui/styles` 3.2.x, `react-aria-components` 1.23.x, `react-aria` 3.54.x, `@internationalized/date` 3.12.x; in sviluppo `tailwindcss` e `@tailwindcss/vite` 4.3.x.
- **Backend (nuove):** nessun pacchetto.
- **Servizi esterni (nuovi):** Geoapify Address Autocomplete, con chiave API gratuita.

**Storage**: `localStorage` del browser per i percorsi salvati. PostgreSQL non cambia: nessuna migrazione.

**Testing**: gli strumenti esistenti. `HttpMessageHandler` finti per Geoapify; `/api/places` intercettato in Playwright.

**Target Platform**: come le feature 001 e 002

**Project Type**: applicazione web (backend REST + SPA) in monorepo

**Performance Goals**:
- risultati della ricerca entro 2 s dall'ultima battuta (SC-004);
- CLS ≤ 0,1, INP ≤ 200 ms; LCP ≤ 2,5 s a 9 Mbps e ≤ 3,7 s sulla 4G lenta (SC-007).

**Constraints**:
- nessuna scrittura di file da shell; TDD imposto da Probity;
- nessun test dipende dalla rete o dalla chiave;
- la chiave API non entra nel repository, nel browser né nei log;
- WCAG 2.1 AA, usabile da 360 px e con la sola tastiera;
- quota Geoapify: 3.000 ricerche al giorno, 5 al secondo; attribuzione obbligatoria.

**Scale/Scope**: 1 pagina ristrutturata, 1 endpoint nuovo, 3 finestre, decine di percorsi salvati per dispositivo.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Esito | Come il piano lo rispetta |
|---|---|---|
| I. TDD | ✅ | Ogni transizione del percorso, formato di coordinate, traduzione, errore e testo nasce da un test che fallisce. Layout, contrasto e sovrapposizione con la mappa si provano in Playwright, prima del CSS che li realizza. |
| II. Clean Code | ✅ | `RoutePlanner` oggi fa tutto: si divide in mappa, pannello e hook, per non aggiungervi tre responsabilità. Soglie con nome (3 caratteri, 300 ms, 5 risultati, 80 caratteri). |
| III. SDD e tracciabilità | ✅ | Spec, piano e (prossimo) `tasks.md` prima del codice; registro aggiornato. |
| IV. Niente file dalla shell | ✅ | `package.json`, configurazioni e `UserSecretsId` con `Write`/`Edit`; `npm install` per le dipendenze. Il comando `dotnet user-secrets` lo esegue l'utente e scrive fuori dal repository. |
| V. Dati affidabili | ✅ | Fonte, validità, dati mancanti e disclaimer restano, spuntati uno per uno (SC-005). Un percorso riaperto si rivaluta sempre. Attribuzioni di Geoapify e OpenStreetMap. |
| VI. Qualità da portfolio | ✅ con rischio | Accento e rosso di HeroUI corretti per il contrasto AA (research R2). Axe anche a finestre aperte. **Rischio:** il peso di HeroUI su LCP, misurato prima e dopo ogni storia (research R10). |
| VII. Architettura DDD a layer | ✅ | `PlaceQuery` e `Place` nel Domain, porta `IPlaceFinder` in Application, Geoapify solo in Infrastructure. Nessun nuovo bounded context. I test di architettura esistenti coprono i nuovi tipi. |
| Stack tecnologico | ✅ | Nessuna voce della tabella cambia: HeroUI e Tailwind sono librerie dentro React + Vite + TypeScript, come Leaflet nella feature 002. |
| Segreti | ✅ | Chiave nei user secrets o in una variabile d'ambiente. Senza chiave l'app funziona, tranne la ricerca per nome. |
| Dipendenze esterne isolate | ✅ | Geoapify dietro `IPlaceFinder`; `localStorage` dietro `SavedRouteStore`. |

**Esito gate pre-Phase 0:** superato. **Esito gate post-Phase 1:** superato.

## Ordine di lavoro e TDD

1. **Base:** misure prima di HeroUI (quickstart, scenario 8); dipendenze e configurazione di Tailwind; tema e lingua.
2. **US1:**
   1. `routeDraftReducer` con le tappe; `useRouteAssessment` che ignora le modifiche ininfluenti (research R9);
   2. struttura della pagina, con i test end-to-end di posizione e scorrimento;
   3. elenco delle tappe in sola lettura, comandi, legenda tra i separatori;
   4. componenti della feature 002 con HeroUI, un componente per ciclo: test esistenti verdi prima e dopo;
   5. spunta di SC-005, axe, prestazioni.
3. **US2:**
   1. backend dal Domain all'Api;
   2. **punto di controllo:** SC-003 con la chiave dell'utente (quickstart, scenario 3). Sotto soglia ci si ferma;
   3. interpretazione del testo, hook di ricerca, campo della tappa;
   4. vista della mappa, attribuzione, axe, prestazioni.
4. **US3:** `SavedRouteStore`; finestra di salvataggio; elenco; conferme; axe, prestazioni.
5. **Documentazione:** README (chiave, fonte dei luoghi, "Non servono segreti" da correggere), quickstart eseguito, registro.

**Cosa serve dall'utente:** la chiave Geoapify, prima del punto di controllo della US2. US1 e US3 non ne dipendono; della US2 si possono scrivere prima il backend, l'interpretazione del testo e l'hook di ricerca, non l'interfaccia.

## Project Structure

### Documentation (this feature)

```text
specs/003-path-builder-layout/
├── plan.md              # questo file
├── research.md          # decisioni tecniche (Phase 0)
├── data-model.md        # tappe, luoghi, percorsi salvati (Phase 1)
├── quickstart.md        # guida di verifica (Phase 1)
├── contracts/
│   ├── openapi.yaml     # GET /api/places
│   └── ui-path-builder.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

Solo i file nuovi o modificati.

```text
backend/
├── src/
│   ├── Valanghe.Domain/Routes/          # + PlaceQuery, PlaceQueryValidationException, Place
│   ├── Valanghe.Application/Routes/     # + IPlaceFinder, PlaceSearchService,
│   │                                    #   PlaceSearchUnavailableException
│   ├── Valanghe.Infrastructure/
│   │   ├── Sources/Geoapify/            # + GeoapifyPlaceFinder, GeoapifyDocument, GeoapifyOptions
│   │   └── DependencyInjection.cs       # ~ AddPlaces
│   └── Valanghe.Api/
│       ├── Controllers/PlacesController.cs
│       ├── Dtos/                        # + PlacesDto
│       ├── ErrorHandling/               # + errori della ricerca
│       └── Valanghe.Api.csproj          # ~ UserSecretsId
└── tests/                               # Domain, Application, Infrastructure, Api

frontend/
├── index.html                           # ~ tema chiaro, preconnect alle tile
├── vite.config.ts                       # ~ plugin di Tailwind
├── src/
│   ├── app/
│   │   ├── App.tsx                      # ~ lingua, struttura a tutta altezza
│   │   └── styles.css                   # + Tailwind, HeroUI, correzioni del tema
│   ├── features/route-planner/
│   │   ├── RoutePlanner.tsx             # ~ compone mappa e pannello
│   │   ├── PathPanel.tsx                # + pannello
│   │   ├── RoutePlanner.css             # - sostituito dalle utility
│   │   ├── routeDraftReducer.ts         # - sostituito da waypoints/waypoints.ts (funzioni pure sulle tappe)
│   │   ├── useRouteAssessment.ts        # ~ confronto per contenuto
│   │   ├── api/findPlaces.ts            # + (US2)
│   │   ├── waypoints/                   # + WaypointList, WaypointField, parseWaypointText,
│   │   │                                #   usePlaceSearch, waypointLabel, RouteCommands,
│   │   │                                #   PlaceSearchAttribution
│   │   ├── saved-routes/                # + savedRouteStore, SaveRouteDialog,
│   │   │                                #   SavedRoutesDialog, ConfirmDialog, SavedRoutesFooter,
│   │   │                                #   suggestedRouteName, unsavedChanges (US3)
│   │   ├── components/                  # ~ componenti della 002 con HeroUI;
│   │   │                                #   PointList sostituito da waypoints/
│   │   └── map/                         # ~ isolamento, vista, numeri delle tappe
│   └── main.tsx                         # ~ nuove dipendenze iniettate
└── e2e/                                 # ~ layout, home, route-planner; + theme, loading, places, saved-routes
```

**Structure Decision**: la struttura esistente non cambia. Nel backend la ricerca vive nel contesto Routes. Nel frontend la feature `route-planner` acquista due sottocartelle coese, `waypoints/` e `saved-routes/`, accanto a `map/`.

## Complexity Tracking

**Deroga (Principio VI):** sulla 4G lenta LCP supera i 2,5 s: 3,2 s prima della feature, 3,7 s dopo la User Story 1 per il peso di HeroUI. L'utente ha accettato il nuovo limite di 3,7 s (SC-007); la correzione resta annotata in "Da fare".

Rischi aperti:

| Rischio | Quando si scioglie | Se va male |
|---|---|---|
| Geoapify non trova abbastanza rifugi e passi (SC-003) | punto di controllo della US2 | si decide con l'utente: altro servizio dietro la stessa porta, o soglia diversa |
| HeroUI peggiora LCP sulla 4G lenta (SC-007) | misura a fine US1 | altre azioni di research R10; poi si decide con l'utente |
| Condizioni di Geoapify sulla conservazione dei nomi | prima della US3 | si salvano solo le coordinate, senza il nome del luogo |

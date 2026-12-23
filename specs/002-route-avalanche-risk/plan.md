# Implementation Plan: Rischio valanghe lungo un percorso pianificato

**Branch**: `002-route-avalanche-risk` | **Date**: 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

La feature trasforma il bollettino Euregio del giorno in indicazioni sul percorso disegnato dall'utente:

- **Acquisizione:** un servizio in background legge ogni 15 minuti i bollettini CAAML v6 di oggi e domani da avalanche.report. Li traduce nel Domain con un anti-corruption layer e li salva in PostgreSQL (primo uso di EF Core). All'avvio acquisisce anche i confini delle micro-regioni EAWS.
- **Valutazione:** `POST /api/route-assessments` divide il percorso in tratti di al massimo 50 m. Per ogni tratto:
  - trova la micro-region con NetTopologySuite;
  - legge le quote dalle tile Terrarium di Mapterhorn;
  - calcola pendenza ed esposizione con il metodo di Horn, nel Domain;
  - classifica il tratto con le regole del Domain (`RegionForecast.Assess`).
  
  Restituisce anche riepilogo, attrezzatura e attribuzioni.
- **Interfaccia:** la pagina principale diventa il pianificatore: scelta della data, mappa Leaflet con sfondo OpenTopoMap, disegno con mouse, tocco e tastiera, tratti classificati con legenda, elenco spiegato e attrezzatura.

Decisioni e alternative in [research.md](./research.md).

## Technical Context

**Language/Version**: C# su .NET 10 (SDK 10.0.4xx); TypeScript 6.0 (`strict`) su Node ≥ 22

**Primary Dependencies**:
- **Backend (nuove):**
  - `Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.x e `Microsoft.EntityFrameworkCore.Design` 10.0.x, con lo strumento locale `dotnet-ef`;
  - `NetTopologySuite` 2.6.x e `NetTopologySuite.IO.GeoJSON4STJ` 4.0.0;
  - `SkiaSharp` 3.x (+ `SkiaSharp.NativeAssets.Linux.NoDependencies`);
  - `Microsoft.Extensions.Http` e `Microsoft.Extensions.Caching.Memory` 10.0.x.
- **Frontend (nuove):** `leaflet` 1.9.x, `react-leaflet` 5.x, `@types/leaflet`.
- **Esistenti:** come nella feature 001.

**Storage**: PostgreSQL 18. Nuove tabelle `bulletins` (previsioni in JSONB come complex type) e `micro_regions` (GeoJSON come testo); prima migrazione EF Core. Niente PostGIS (R5, R12).

**Testing**:
- **Backend:** xUnit v3. Nuovi progetti `Valanghe.Domain.Tests` e `Valanghe.Application.Tests`. Testcontainers per EF Core e migrazioni. `FakeTimeProvider` per date e acquisizione. `HttpMessageHandler` finti per le fonti. ArchUnitNET con le regole di Domain e Application.
- **Frontend:** Vitest + Testing Library; Playwright con API e tile intercettate (`page.route`) e axe.

**Target Platform**: come la feature 001: sviluppo locale con Docker; browser moderni desktop e mobile

**Project Type**: applicazione web (backend REST + SPA) in monorepo

**Performance Goals**:
- Valutazione di un percorso di 30 km entro 5 s (SC-002), con le tile già in cache entro 1 s.
- Bollettino nuovo disponibile entro 30 minuti dalla pubblicazione (SC-006).
- Pagina principale entro le soglie Core Web Vitals su mobile (SC-009); la mappa si carica in differita.

**Constraints**:
- Nessuna scrittura di file da shell (eccetto `dotnet ef migrations add/remove`); TDD imposto da Probity.
- Nessun test dipende dalla rete.
- Licenze e attribuzioni:
  - bollettini CC BY 4.0, con le aggiunte distinte dall'originale;
  - micro-regioni CC0;
  - terreno: fonti Mapterhorn;
  - mappa CC BY-SA.
- User-Agent univoco verso avalanche.report.
- WCAG 2.1 AA, usabile da 360 px e con la sola tastiera.

**Scale/Scope**:
- 1 fonte, circa 92 micro-regioni, 2 bollettini attivi (oggi e domani).
- Percorsi fino a 30 km, cioè circa 600 tratti.
- 2 endpoint nuovi, 1 pagina.
- Utenti: dimostrativo, poche richieste contemporanee.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principio | Esito | Come il piano lo rispetta |
|---|---|---|
| I. TDD | ✅ | Ogni regola (grado, fasce di quota con `treeline`, esposizioni, Horn, segmentazione, classificazione, attrezzatura, data proposta), ogni traduzione CAAML, ogni porta e ogni componente nasce da un test che prima fallisce. Configurazioni e migrazioni generate non hanno comportamento proprio; le migrazioni sono verificate con Testcontainers. Vedi "Ordine di lavoro e TDD". |
| II. Clean Code | ✅ | Costanti con nome per le soglie di dominio (30°, 5°, 50 m, 30 km, 1800/2200 m, 15 min). Regole nei value object; servizi applicativi che coordinano soltanto. |
| III. SDD e tracciabilità | ✅ | Spec chiarita, piano e (prossimo) `tasks.md` prima del codice; registro aggiornato a ogni passo. |
| IV. Niente file dalla shell | ✅ | Tutti i file con `Write`/`Edit`. Migrazioni solo con `dotnet ef migrations add`, mai modificate a mano. Nessun dato esterno scaricato in file: micro-regioni, bollettini e terreno si acquisiscono a runtime (R5, R6). Le fixture di test sono piccoli JSON scritti a mano o immagini generate nel test. |
| V. Dati affidabili | ✅ | Fonte, orario di pubblicazione e validità in ogni valutazione. Bollettino scaduto mai attuale. "Dati non disponibili" esplicito; nessun grado inventato. Scala EAWS a 5 gradi. Attribuzioni CC BY 4.0 per servizio, con la valutazione distinta dal bollettino ufficiale. Il limite del bosco è una stima dichiarata (R4, decisa dall'utente). |
| VI. Qualità da portfolio | ✅ | Livelli distinti anche per spessore e tratteggio; grado con numero ed etichetta; flusso completo da tastiera; 360 px; axe in Playwright; mappa caricata in differita e spazio riservato per CLS. |
| VII. Architettura DDD a layer | ✅ con nota | Regole nel Domain (`RegionForecast.Assess`, `TerrainSample.FromElevationGrid`, `PlannedRoute.Segments`, `EquipmentList.For`). L'Application coordina con le porte `IBulletinRepository`, `IBulletinSource`, `IMicroRegionLocator`, `IMicroRegionSource`, `ITerrainModel` e `TimeProvider`. Infrastructure implementa le porte: `Persistence`, `Repositories`, `Sources` (ACL CAAML, EAWS, Mapterhorn) e `Ingestion`. I test di architettura aggiungono le regole di Domain e Application. **Nota:** nasce un terzo bounded context, **Routes** (percorso, tratti, valutazione, attrezzatura), accanto a Bulletins e Regions. La constitution elenca Bulletins e Regions senza escluderne altri; Routes dipende da Bulletins, mai il contrario. Nasce anche un piccolo **nucleo condiviso Geography** (`GeoPoint`, `ElevationGrid`, `TerrainSample`), usato da Bulletins e Routes: non è un bounded context e non dipende da nessuno di essi. Così Bulletins non dipende da Routes. Entrambe le regole sono verificate da test di architettura. |
| Stack tecnologico | ✅ | EF Core su PostgreSQL come da tabella; PostGIS non serve. Librerie di supporto aggiunte: NetTopologySuite, SkiaSharp, Leaflet, react-leaflet. |
| Dipendenze esterne isolate | ✅ | Bollettini, micro-regioni e terreno stanno dietro porte dell'Application; le tile della mappa sono confinate nel componente mappa e intercettate negli end-to-end. |

**Esito gate pre-Phase 0:** superato. **Esito gate post-Phase 1:** superato. Data model e contratti rispettano i layer. Il bounded context Routes è stato approvato dall'utente insieme al piano; il nucleo Geography, nato durante i task, è stato confermato dopo `/speckit-analyze` (2026-12-22).

## Ordine di lavoro e TDD

Probity applica `enforceTdd` ai file di codice, tranne i `*.config.*`. I task di `/speckit-tasks` seguiranno quest'ordine. Ogni regola è un ciclo red → green → refactor.

1. **Configurazione senza comportamento**, scritta con `Write`:
   - nuovi `.csproj` (`Domain.Tests`, `Application.Tests`) e riferimenti;
   - voci in `Directory.Packages.props`;
   - `.config/dotnet-tools.json`;
   - impostazioni in `appsettings*.json` (URL delle fonti, intervallo di acquisizione, User-Agent);
   - `package.json` del frontend.
2. **Domain, dal basso:**
   1. Regions e Geography: `MicroRegionId`, `GeoPoint`, `ElevationGrid`/`TerrainSample` (Horn, pianeggiante);
   2. Bulletins: `DangerLevel`, `Aspect`/`AspectSet`, `ElevationBound`/`ElevationBand` (con `treeline`), `DayPeriod`, `DangerRating`, `AvalancheProblem`;
   3. `RegionForecast.DangerLevelAt` e `Assess` (un caso di FR-012 per ciclo);
   4. `Bulletin` (scadenza, `Supersedes`);
   5. Routes: `PlannedRoute` (validazione, segmentazione), `OutingDatePolicy`, `SegmentAssessment`, `RouteSummary`, `EquipmentList`.
3. **Application:**
   - `RouteAssessmentService`: bollettino assente o scaduto, micro-region mancante, terreno mancante, composizione del risultato;
   - `OutingDatesService`;
   - `BulletinIngestionService`: nuovo, aggiornato, fonte in errore.
4. **Infrastructure:**
   1. ACL CAAML (fixture JSON) e client Euregio;
   2. ACL GeoJSON EAWS e `MicroRegionLocator` (STRtree);
   3. decodifica Terrarium e `MapterhornTerrainModel` con cache;
   4. `ValangheDbContext`, configurazioni, repository e prima migrazione (Testcontainers);
   5. `BulletinIngestionWorker` (`FakeTimeProvider`);
   6. `AddInfrastructure`.
5. **Api:** `OutingDatesController` e `RouteAssessmentsController` con DTO e mapping; errori 400 con `errorCode`; documento OpenAPI coerente con il contratto.
6. **Architettura:** regole di Domain e Application, una per test.
7. **Frontend:**
   - client API e tipi;
   - reducer del disegno;
   - formattatori dei testi (grado, fasce, esposizioni, distanze);
   - componenti: scelta della data, info bollettino, elenco dei punti, tratti segnalati, legenda, riepilogo, attrezzatura;
   - mappa (in differita);
   - composizione in `App`.
8. **End-to-end:** flusso con mouse, flusso con sola tastiera, errori, 360 px, axe; API e tile intercettate.
9. **Documentazione:** README (nuove variabili, fonti e attribuzioni), quickstart eseguito, registro.

## Project Structure

### Documentation (this feature)

```text
specs/002-route-avalanche-risk/
├── plan.md              # questo file
├── research.md          # decisioni tecniche (Phase 0)
├── data-model.md        # tipi del Domain, vincoli, persistenza (Phase 1)
├── quickstart.md        # guida di verifica end-to-end (Phase 1)
├── contracts/
│   ├── openapi.yaml     # GET /api/outing-dates, POST /api/route-assessments
│   └── ui-route-planner.md
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
.config/dotnet-tools.json            # dotnet-ef come tool locale

backend/
├── src/
│   ├── Valanghe.Domain/
│   │   ├── Geography/               # nucleo condiviso: GeoPoint, ElevationGrid, TerrainSample
│   │   ├── Regions/MicroRegionId.cs
│   │   ├── Bulletins/               # DangerLevel, Aspect, AspectSet, ElevationBound, ElevationBand,
│   │   │                            # DayPeriod, DangerRating, AvalancheProblemType, AvalancheProblem,
│   │   │                            # AttentionLevel, TerrainAssessment, RegionForecast,
│   │   │                            # BulletinSource, Bulletin
│   │   └── Routes/                  # PlannedRoute, RouteSegment, OutingDatePolicy, RouteValidationException,
│   │                                # SegmentAssessment, UnavailabilityReason, RouteSummary,
│   │                                # EquipmentItem, EquipmentList
│   ├── Valanghe.Application/
│   │   ├── Bulletins/               # IBulletinRepository, IBulletinSource, BulletinIngestionService
│   │   ├── Regions/                 # IMicroRegionLocator, IMicroRegionSource, IMicroRegionRepository
│   │   └── Routes/                  # ITerrainModel, RouteAssessmentService, OutingDatesService
│   ├── Valanghe.Infrastructure/
│   │   ├── Persistence/             # ValangheDbContext, configurazioni, Migrations/
│   │   ├── Repositories/            # BulletinRepository, MicroRegionRepository
│   │   ├── Sources/
│   │   │   ├── Euregio/             # CaamlBulletinSource, DTO CAAML, CaamlTranslator
│   │   │   ├── EawsRegions/         # EawsMicroRegionSource, MicroRegionLocator (STRtree)
│   │   │   └── Mapterhorn/          # MapterhornTerrainModel, TerrariumTile, cache
│   │   ├── Ingestion/BulletinIngestionWorker.cs
│   │   └── DependencyInjection.cs
│   └── Valanghe.Api/
│       ├── Controllers/             # OutingDatesController, RouteAssessmentsController (+ HealthController)
│       └── Dtos/                    # DTO di richiesta e risposta, mapping
└── tests/
    ├── Valanghe.Domain.Tests/       # nuovo
    ├── Valanghe.Application.Tests/  # nuovo
    ├── Valanghe.Infrastructure.Tests/   # + Fixtures/*.json scritti a mano
    ├── Valanghe.Api.Tests/
    └── Valanghe.ArchitectureTests/

frontend/
├── src/
│   ├── app/App.tsx                  # compone pianificatore, stato e disclaimer
│   ├── features/route-planner/
│   │   ├── api/                     # fetchOutingDates, assessRoute (+ tipi del contratto)
│   │   ├── routeDraftReducer.ts     # stato del disegno
│   │   ├── formatting/              # testi di grado, fasce, esposizioni, distanze
│   │   ├── map/RouteMap.tsx         # Leaflet, caricato in differita
│   │   └── components/              # OutingDatePicker, BulletinInfo, PointList, FlaggedSegments,
│   │                                # Legend, RouteSummary, EquipmentPanel, AssessmentStatus
│   ├── features/system-status/      # invariato
│   └── shared/ui/Disclaimer.tsx
└── e2e/route-planner.spec.ts        # + home.spec.ts aggiornato
```

**Structure Decision**: la stessa struttura a layer della feature 001. Nel backend i bounded context Bulletins, Regions e Routes, e il nucleo condiviso Geography, sono cartelle e namespace in ogni progetto. Nel frontend nasce la feature `route-planner`. Nascono i progetti di test di Domain e Application, come previsto da R1 della feature 001.

## Complexity Tracking

Nessuna violazione della constitution da giustificare. Note:

- terzo bounded context **Routes** (Constitution Check, VII);
- nucleo condiviso **Geography**, senza dipendenze verso i bounded context (Constitution Check, VII);
- geometrie in memoria con NetTopologySuite invece di PostGIS (R5);
- tile del terreno da un servizio pubblico senza policy dichiarata, mitigato con cache e URL configurabile (R6).

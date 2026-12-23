---

description: "Task list per la feature 002-route-avalanche-risk"
---

# Tasks: Rischio valanghe lungo un percorso pianificato

**Input**: documenti di design in `specs/002-route-avalanche-risk/`

**Prerequisites**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Tests**: **obbligatori** (constitution, Principio I). Ogni comportamento ha una coppia di task:

- un task **Red**, che scrive **un solo** test e lo esegue, verificando che fallisca per il motivo atteso (un'asserzione, non un errore di compilazione);
- un task **Green + Refactor**, che scrive il codice minimo per farlo passare, esegue tutta la suite e poi rifattorizza secondo il Clean Code, a suite verde.

Quando un task Red elenca più test, si scrivono **uno alla volta**, ciascuno col suo ciclo Red → Green.

In C#, se il test non compila per un tipo mancante: prima si **esegue** il test e si legge l'errore di compilazione, poi si aggiunge lo stub minimo (firma vuota o `throw new NotImplementedException()`), così che il fallimento sia un'asserzione.

**Organization**: task raggruppati per user story; ogni story è verificabile da sola.

**Probity** (lezioni della feature 001):
- I file di configurazione (`.csproj`, `.slnx`, `*.props`, JSON, YAML, `*.config.ts`) non hanno comportamento e si scrivono senza test. Le fixture JSON dei test sono dati, non codice.
- I file di codice (`.cs`, `.ts`, `.tsx`, `.css`) richiedono un test che fallisce prima.
- Tutti i file si scrivono con `Write`/`Edit`, mai dalla shell. Unica eccezione: `dotnet ef migrations add/remove` (T057).
- Un test, un comportamento: niente test che raggruppano asserzioni su comportamenti diversi.
- Costanti e import si definiscono nella stessa modifica che li usa, o prima.
- Nel refactor, per estrarre un helper si fa prima usare dal chiamante, poi lo si aggiunge.
- Quando un Green collega un modulo già testato uscito dalla finestra di Probity, prima si mostra il modulo (`cat`) e si eseguono i suoi test.
- Se Probity blocca un passo consentito, fermarsi e chiedere all'utente; mai modificare `probity.config.ts` o gli hook.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: eseguibile in parallelo (file diversi, nessuna dipendenza da task incompleti)
- **[Story]**: user story di riferimento (US1, US2)
- **Citazioni dei vincoli**: `data-model.md` → `Entità.campo` rimanda alla definizione canonica in [data-model.md](./data-model.md).

## Path Conventions

Web app: `backend/src/`, `backend/tests/`, `frontend/src/`, `frontend/e2e/`. Nel backend, i bounded context sono cartelle e namespace: `Geography`, `Regions`, `Bulletins`, `Routes`.

---

## Phase 1: Setup (configurazione condivisa, senza comportamento)

**Purpose**: dipendenze, progetti di test nuovi e impostazioni secondo [plan.md](./plan.md) e [research.md](./research.md). Nessun file di codice.

- [X] T001 *(Esito: Npgsql EF 10.0.4, EF Design 10.0.16, NetTopologySuite 2.6.0, GeoJSON4STJ 4.0.0, SkiaSharp 3.119.4, Microsoft.Extensions.* 10.0.16. Le 11.x esistono ma sono per .NET 11.)* Aggiornare `backend/Directory.Packages.props` con le versioni (research R5, R6, R12):
  - produzione: `Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.x, `Microsoft.EntityFrameworkCore.Design` 10.0.x, `NetTopologySuite` 2.6.x, `NetTopologySuite.IO.GeoJSON4STJ` 4.0.0, `SkiaSharp` 3.x, `SkiaSharp.NativeAssets.Linux.NoDependencies` 3.x, `Microsoft.Extensions.Http` 10.0.x, `Microsoft.Extensions.Caching.Memory` 10.0.x, `Microsoft.Extensions.Logging.Abstractions` 10.0.x, `Microsoft.Extensions.Hosting.Abstractions` 10.0.x;
  - le versioni esatte sono le ultime stabili compatibili con .NET 10 al momento del task, verificate con `dotnet package search` o la pagina NuGet.
- [X] T002 Aggiornare i progetti di produzione:
  - `backend/src/Valanghe.Application/Valanghe.Application.csproj`: `Microsoft.Extensions.Logging.Abstractions`;
  - `backend/src/Valanghe.Infrastructure/Valanghe.Infrastructure.csproj`: EF Core Npgsql, NetTopologySuite, GeoJSON4STJ, SkiaSharp (+ asset Linux), `Microsoft.Extensions.Http`, `Microsoft.Extensions.Caching.Memory`, `Microsoft.Extensions.Hosting.Abstractions`;
  - `backend/src/Valanghe.Api/Valanghe.Api.csproj`: `Microsoft.EntityFrameworkCore.Design` con `PrivateAssets=all` (progetto di avvio per `dotnet ef`).
- [X] T003 Creare i progetti di test nuovi (research R14; R1 della feature 001) e aggiungerli a `backend/Valanghe.slnx` sotto `tests`:
  - `backend/tests/Valanghe.Domain.Tests/Valanghe.Domain.Tests.csproj`: riferisce solo Domain; pacchetti xUnit v3 come gli altri progetti di test;
  - `backend/tests/Valanghe.Application.Tests/Valanghe.Application.Tests.csproj`: riferisce Application e Domain; xUnit v3, `Microsoft.Extensions.TimeProvider.Testing`.
- [X] T004 [P] Aggiornare `backend/tests/Valanghe.Infrastructure.Tests/Valanghe.Infrastructure.Tests.csproj` con `Microsoft.Extensions.TimeProvider.Testing` e `SkiaSharp` (per generare le tile di prova), e con le fixture `Fixtures/**/*.json` copiate nell'output.
- [X] T005 [P] Creare `.config/dotnet-tools.json` con `dotnet-ef` 10.0.x (research R12).
- [X] T006 [P] *(Esito: tag fissato v9.6.0 del 2026-12-21, con la chiave aggiuntiva `DataVersion`.)* Aggiornare `backend/src/Valanghe.Api/appsettings.json` con le sezioni (research R1, R2, R5, R6):
  - `Sources:Euregio`: `BaseUrl` `https://static.avalanche.report/bulletins/`, `Language` `it`, `SourceUrl` `https://avalanche.report/bulletin/`;
  - `Sources:EawsRegions`: `BaseUrl` raw del repository `eaws/eaws-regions` a un **tag fissato** (l'ultimo tag al momento del task), `RegionPrefixes` `["AT-02","AT-07","IT-32-BZ","IT-32-TN"]`;
  - `Terrain`: `TileUrlTemplate` `https://tiles.mapterhorn.com/{z}/{x}/{y}.webp`, `Zoom` 14, `CacheSizeTiles` 64;
  - `Ingestion`: `Interval` `00:15:00`;
  - `Http`: `UserAgent` `Valanghe-demo/1.0`, `TimeoutSeconds` 10.
  
  In `appsettings.Development.json`: `Database:MigrateOnStartup` `true`.
- [X] T007 [P] Aggiornare `frontend/package.json`: dipendenze `leaflet` 1.9.x e `react-leaflet` 5.x, devDependency `@types/leaflet` (research R13).
- [X] T008 *(Esito: build con 0 avvisi; Domain.Tests e Application.Tests chiudono con codice 8, "nessun test eseguito"; i 16 test esistenti restano verdi.)* Installare dalla shell (consentito): `dotnet restore backend/Valanghe.slnx`, `dotnet tool restore`, `npm --prefix frontend install`. Verificare che `dotnet build backend/Valanghe.slnx` riesca e che i due progetti di test nuovi, ancora vuoti, chiudano con il codice "nessun test eseguito".

**Checkpoint**: dipendenze installate, progetti di test pronti, build verde. Voce della fase in `PROJECT_DOCUMENTATION.md`.

---

## Phase 2: Foundational (bollettini e micro-regioni acquisiti e salvati)

**Purpose**: il modello del bollettino nel Domain, le porte, l'acquisizione da Euregio e da EAWS, la persistenza e il servizio in background (FR-001…FR-004, research R1–R5, R12). Senza questa fase nessuna valutazione è possibile.

**⚠️ CRITICAL**: le user story del backend iniziano solo dopo questa fase.

### Domain: Regions e Geography

- [X] T009 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Regions/MicroRegionIdTests.cs`: `Create_AcceptsEawsIdentifiers` (`AT-07-14-01`, `IT-32-BZ-01`, `IT-32-TN-13`) e `Create_Throws_WhenFormatIsInvalid` (`""`, `"it-32"`, `"AT07"`). Vedere fallire.
- [X] T010 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Regions/MicroRegionId.cs` (record con uguaglianza per valore; formato di `data-model.md` → `MicroRegionId.Value`). Suite verde.
- [X] T011 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Geography/GeoPointTests.cs`: `Constructor_Throws_WhenLatitudeIsOutOfRange`, `Constructor_Throws_WhenLongitudeIsOutOfRange`, `DistanceTo_ReturnsHaversineMeters` (da (46,0; 11,0) a (47,0; 11,0): 111 194,9 m ± 0,1 m, cioè 1° di latitudine con il raggio medio di 6 371 000 m), `Offset_MovesNorthByMeters` e `Offset_MovesEastByMeters` (10 m ± 0,01 m). Un test alla volta.
- [X] T012 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Geography/GeoPoint.cs` (`data-model.md` → `GeoPoint.Latitude`, `GeoPoint.Longitude`; costante con nome per il raggio terrestre medio). Suite verde.

### Domain: Bulletins (research R3, R4, R9)

- [X] T013 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/DangerLevelTests.cs`: `Constructor_Throws_WhenOutsideOneToFive`, `Label_ReturnsItalianEawsLabel` (1 "debole" … 5 "molto forte"), `IsHigh_IsTrueOnlyForFourAndFive`, `Max_ReturnsHigherLevel`. Un test alla volta.
- [X] T014 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/DangerLevel.cs` (`data-model.md` → `DangerLevel.Value`, `DangerLevel.Label`). Suite verde.
- [X] T015 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/AspectSetTests.cs`: `Constructor_Throws_WhenEmpty`, `All_ContainsEveryAspect`, `Contains_IsTrueOnlyForIncludedAspects`. Un test alla volta.
- [X] T016 [Green + Refactor] *(Esito: `Aspect` spostato poi in `Geography/Aspect.cs` durante T019, perché `TerrainSample` lo usa e il nucleo non può dipendere da Bulletins.)* Implementare `backend/src/Valanghe.Domain/Bulletins/Aspect.cs` (enum) e `backend/src/Valanghe.Domain/Bulletins/AspectSet.cs` (`data-model.md` → `AspectSet.Aspects`). Suite verde.
- [X] T017 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/ElevationBandTests.cs`, un test alla volta:
  - `Meters_Throws_WhenOutsideZeroToNineThousand` (`data-model.md` → `ElevationBound` variante `Meters`);
  - `Constructor_Throws_WhenLowerIsNotBelowUpper`;
  - `Contains_IncludesNumericLowerBound` (2200: 2199 no, 2200 sì; `data-model.md` → `ElevationBand.Lower`);
  - `Contains_IncludesNumericUpperBound` (2200: 2200 sì, 2201 no; `data-model.md` → `ElevationBand.Upper`);
  - `All_ContainsEveryElevation`;
  - `Contains_TreatsTreelineLowerBoundAs1800` (1800 sì, 1799 no);
  - `Contains_TreatsTreelineUpperBoundAs2200` (2200 sì, 2201 no);
  - `UsesTreeline_IsTrueWhenAnyBoundIsTreeline`.
- [X] T018 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/ElevationBound.cs` e `backend/src/Valanghe.Domain/Bulletins/ElevationBand.cs` (`data-model.md` → `ElevationBound` variante `Meters`, `ElevationBand.Lower`, `ElevationBand.Upper`; costanti con nome 1800 e 2200 per il limite del bosco, research R4). Suite verde.
- [X] T019 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Geography/TerrainSampleTests.cs`, un test alla volta (research R7):
  - `FromElevationGrid_ReturnsZeroSlopeAndNoAspect_ForFlatGrid`;
  - `FromElevationGrid_ReturnsSlope_ForUniformIncline` (piano inclinato di 30° ± 0,5°);
  - `FromElevationGrid_ReturnsAspectOfSteepestDescent` (un pendio che scende verso nord-est → `NE`; uno verso sud → `S`);
  - `FromElevationGrid_ReturnsNoAspect_BelowFiveDegrees`;
  - `FromElevationGrid_UsesCentralElevation`;
  - `IsSteep_IsTrueFromThirtyDegrees`;
  - `ElevationGrid_Throws_WhenNotNineFiniteValues` e `ElevationGrid_Throws_WhenSpacingIsNotPositive`;
  - `SamplePointsAround_ReturnsNinePointsInGridOrder` (nord-ovest per primo, passo in metri ± 0,01 m).
- [X] T020 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Geography/ElevationGrid.cs` e `backend/src/Valanghe.Domain/Geography/TerrainSample.cs` (`data-model.md` → `ElevationGrid.Elevations`, `ElevationGrid.Spacing`, `TerrainSample.Elevation`, `TerrainSample.SlopeDegrees`, `TerrainSample.Aspect`; costanti con nome 30° e 5°; metodo di Horn). Suite verde.
- [X] T021 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/AvalancheProblemTests.cs`: `Affects_IsTrue_WhenElevationAndAspectMatch`, `Affects_IsFalse_WhenAspectDiffers`, `Affects_IsFalse_WhenElevationOutsideBand`, `Affects_IsFalse_ForFlatTerrain`. Un test alla volta.
- [X] T022 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/AvalancheProblemType.cs`, `DayPeriod.cs`, `DangerRating.cs` e `AvalancheProblem.cs` (`data-model.md` → `DangerRating.Level`, `DangerRating.Elevation`, `DangerRating.Period`, `AvalancheProblem.Type`, `AvalancheProblem.Aspects`, `AvalancheProblem.Elevation`, `AvalancheProblem.Period`). Suite verde.
- [X] T023 [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/RegionForecastTests.cs` con i test di costruzione e grado, uno alla volta:
  - `Constructor_Throws_WhenRegionNameIsEmptyOrTooLong` (`data-model.md` → `RegionForecast.RegionName`);
  - `IsRatedAt_IsFalse_WithoutDangerRatings` (`data-model.md` → `RegionForecast.DangerRatings`);
  - `IsRatedAt_IsFalse_WhenNoRatingCoversElevation` (solo "sopra i 2200 m", quota 1500 m);
  - `DangerLevelAt_ReturnsRatingWhoseBandContainsElevation` (moderato sotto 1800, marcato sopra);
  - `DangerLevelAt_ReturnsHighestAcrossDayPeriods` (FR-014);
  - `DangerLevelAt_ReturnsHighest_InTreelineOverlap` (1900 m con "sotto il limite del bosco: 2" e "sopra: 3" → 3).
- [X] T024 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/RegionForecast.cs` con costruttore, `IsRatedAt` e `DangerLevelAt` (`data-model.md` → `RegionForecast.RegionId`, `RegionForecast.RegionName`, `RegionForecast.DangerRatings`, `RegionForecast.Problems`). Suite verde.
- [X] T025 [Red] Aggiungere in `RegionForecastTests.cs` i test della classificazione FR-012 (research R9), uno alla volta:
  - `Assess_IsCritical_WhenProblemMatchesAndSlopeIsAtLeastThirty`;
  - `Assess_IsToEvaluate_WhenProblemMatchesButSlopeIsBelowThirty`;
  - `Assess_IsToEvaluate_WhenSteepWithoutProblemAndDangerIsHigh` (grado 4, `IsDiffuseHighDanger` vero);
  - `Assess_IsNoMatch_WhenSteepWithoutProblemAndDangerIsBelowFour`;
  - `Assess_IsNoMatch_ForFlatTerrain`;
  - `Assess_ListsMatchedProblemsOfBothDayPeriods` (FR-014);
  - `Assess_FlagsDangerVariesDuringDay_WhenEarlierAndLaterDiffer`;
  - `Assess_FlagsTreelineEstimate_WhenAMatchedBandUsesTreeline`;
  - `Assess_ReportsDangerLevelAtElevation`;
  - `Assess_ReportsPeriodOfHighestDangerLevel` (grado 2 al mattino e 3 al pomeriggio → `Later`; uguali → `AllDay`);
  - `Assess_Throws_WhenNotRatedAtElevation`.

  Esito: aggiunto `Assess_ReportsPeriodOfHighestDangerLevel_ForDiffuseHighDanger`, perché FR-013/FR-014 chiedono la parte della giornata anche quando la segnalazione dipende solo dal grado 4–5.
- [X] T026 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/AttentionLevel.cs`, `TerrainAssessment.cs` e `RegionForecast.Assess` (`data-model.md` → `TerrainAssessment.Level`, `TerrainAssessment.DangerLevel`, `TerrainAssessment.DangerLevelPeriod`, `TerrainAssessment.MatchedProblems`, `TerrainAssessment.DangerVariesDuringDay`, `TerrainAssessment.UsesTreelineEstimate`, `TerrainAssessment.IsDiffuseHighDanger`). Un ciclo per test di T025. Suite verde.
- [X] T027 [P] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/BulletinSourceTests.cs`: `AttributionFor_ReturnsAvalancheServiceOfRegionPrefix` (AT-07 → Tirolo, IT-32-BZ → Bolzano, IT-32-TN → Trento, AT-02 → Carinzia; nomi in research R1). Vedere fallire.
- [X] T028 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/BulletinSource.cs` (`data-model.md` → `BulletinSource.Name`, `BulletinSource.Url`, `BulletinSource.License`) con `BulletinSource.Euregio` come istanza nota. Suite verde.
- [X] T029 [Red] Creare `backend/tests/Valanghe.Domain.Tests/Bulletins/BulletinTests.cs`, un test alla volta:
  - `Constructor_Throws_WhenValidFromIsNotBeforeValidUntil` (`data-model.md` → `Bulletin.ValidFrom`, `Bulletin.ValidUntil`);
  - `Constructor_Throws_WhenPublishedAfterValidUntil` (`data-model.md` → `Bulletin.PublishedAt`);
  - `Constructor_Throws_WhenForecastsAreEmptyOrRegionsRepeat` (`data-model.md` → `Bulletin.Forecasts`);
  - `IsExpiredAt_IsTrueFromValidUntil` (prima di `ValidFrom` non è scaduto; da `ValidUntil` sì);
  - `ForecastFor_ReturnsForecastOfRegion`, `ForecastFor_ReturnsNothing_ForUnknownRegion` (senza `null`: `TryGetForecast`);
  - `Supersedes_IsTrue_ForSameSourceAndDateWithLaterPublication`.

  Esito: `ForecastFor` è `TryGetForecast` (con `TryGetForecast_IsFalse_ForUnknownRegion`); aggiunto `Supersedes_IsFalse_ForAnotherValidityDate`. Il confronto della fonte non ha un test, perché esiste una sola fonte (`BulletinSource.Euregio`, costruttore privato): arriverà con la seconda fonte. `Id`, `Source`, `ValidFrom` e `IsUnscheduled` si memorizzano quando un test dell'acquisizione o della persistenza li usa.
- [X] T030 [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Bulletins/Bulletin.cs` (aggregate root, `data-model.md` → `Bulletin.Id`, `Bulletin.Source`, `Bulletin.ValidityDate`, `Bulletin.ValidFrom`, `Bulletin.ValidUntil`, `Bulletin.PublishedAt`, `Bulletin.IsUnscheduled`, `Bulletin.Forecasts`). Suite verde.

### Application: porte e acquisizione (research R2, R5)

- [X] T031 [Red] Creare `backend/tests/Valanghe.Application.Tests/Bulletins/BulletinIngestionServiceTests.cs` con porte finte scritte nel progetto di test (`FakeBulletinSource`, `InMemoryBulletinRepository`) e `FakeTimeProvider`. Primo test: `IngestAsync_SavesNewBulletinsForTodayAndTomorrow` (date nel fuso `Europe/Rome`). Stub delle porte e del servizio dopo aver letto l'errore di compilazione. Vedere fallire.
- [X] T032 [Green + Refactor] Creare `backend/src/Valanghe.Application/Bulletins/IBulletinSource.cs` (`FetchAsync(DateOnly)` → `BulletinFetchResult`: pubblicato con il bollettino, oppure non pubblicato; errori come `BulletinSourceUnavailableException`), `IBulletinRepository.cs` (`FindAsync(sourceName, date)`, `SaveAsync`) e `BulletinIngestionService.cs`. Fuso orario come costante con nome. Suite verde.
- [X] T033 [Red] Aggiungere, uno alla volta: `IngestAsync_ReplacesBulletin_WhenNewOneSupersedesIt`, `IngestAsync_KeepsBulletin_WhenFetchedOneIsNotNewer`, `IngestAsync_KeepsExistingBulletin_WhenSourceIsUnavailable` (nessun salvataggio, errore registrato), `IngestAsync_DoesNothing_WhenBulletinIsNotPublished`.
- [X] T034 [Green + Refactor] Completare `BulletinIngestionService` (usa `Bulletin.Supersedes`; log con `ILogger`). Un ciclo per test. Suite verde.

  Esito: con una sola fonte, `IBulletinRepository.FindAsync` cerca per data di validità; la chiave (fonte, data) arriverà con la seconda fonte. `BulletinFetchResult` è un record chiuso con i casi `Published` e `NotPublished`; il log usa `[LoggerMessage]`.
- [X] T035 [Red] Creare `backend/tests/Valanghe.Application.Tests/Regions/MicroRegionIngestionServiceTests.cs`: `EnsureLoadedAsync_FetchesAndSavesRegions_WhenRepositoryIsEmpty`, poi `EnsureLoadedAsync_DoesNothing_WhenRegionsAreStored`. Un test alla volta.
- [X] T036 [Green + Refactor] Creare `backend/src/Valanghe.Application/Regions/MicroRegionGeometry.cs` (id + GeoJSON + versione dei dati), `IMicroRegionSource.cs`, `IMicroRegionRepository.cs` e `MicroRegionIngestionService.cs`. Suite verde.

### Infrastructure: bollettini Euregio (research R1, R3)

- [X] T037 [P] Scrivere a mano le fixture JSON CAAML v6 in `backend/tests/Valanghe.Infrastructure.Tests/Fixtures/Euregio/` (forma verificata sui dati reali, research R1): `single-region.json` (un bollettino, una micro-region, un grado, un problema), `elevation-split.json` (gradi sopra e sotto 1800 e un problema sopra `treeline`), `day-periods.json` (`earlier`/`later`), `defaults.json` (problema senza `elevation` né `aspects`, un tipo `favourable_situation`, una regione `no_rating`), `invalid-danger.json` (`mainValue` sconosciuto). Sono dati di test, non codice.
  Esito: una fixture per comportamento invece di `defaults.json`: `missing-aspects-and-elevation.json`, `non-main-problem-types.json`, `no-rating.json`; in più `two-bulletins.json`, `danger-levels.json`, `invalid-aspect.json` e `invalid-period.json`.
- [X] T038 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/Euregio/CaamlTranslatorTests.cs`, un test alla volta:
  - `Translate_MapsValidityAndPublication`;
  - `Translate_CreatesAForecastForEachRegionOfEachBulletin`;
  - `Translate_MapsDangerValuesToEawsLevels`;
  - `Translate_MapsNumericAndTreelineElevationBounds`;
  - `Translate_MapsDayPeriods`;
  - `Translate_UsesAllAspectsAndAllElevations_WhenMissing`;
  - `Translate_IgnoresNonMainProblemTypes`;
  - `Translate_LeavesRegionUnrated_ForNoRating`;
  - `Translate_Throws_ForUnknownValues` (il bollettino è scartato per intero).

  Esito: `Translate_MapsNumericAndTreelineElevationBounds` è diviso in `Translate_MapsNumericElevationBoundsOfDangerRatings` e `Translate_MapsAvalancheProblemWithTreelineBound`. `Translate_Throws_ForUnknownValues` copre grado, esposizione e parte della giornata sconosciuti (`JsonException`).
- [X] T039 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Sources/Euregio/CaamlDocument.cs` (DTO interni del JSON) e `CaamlTranslator.cs` (anti-corruption layer verso `Bulletin`; nessun tipo CAAML esce dalla cartella). Un ciclo per test. Suite verde.
  Esito: per avere `ValidFrom` e `IsUnscheduled`, `Bulletin` ora conserva i due valori.
- [X] T040 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/Euregio/CaamlBulletinSourceTests.cs` con un `HttpMessageHandler` finto, un test alla volta:
  - `FetchAsync_RequestsDateUrlInConfiguredLanguage` (`{BaseUrl}{data}/{data}_EUREGIO_it_CAAMLv6.json`);
  - `FetchAsync_SendsConfiguredUserAgent`;
  - `FetchAsync_ReturnsNotPublished_On404`;
  - `FetchAsync_Throws_OnServerErrorOrInvalidJson` (`BulletinSourceUnavailableException`).

  Esito: lo User-Agent è configurato sui client tipizzati in `AddInfrastructure` (`Http:UserAgent`) ed è verificato da T055, non dalla sorgente. Aggiunti `FetchAsync_ReturnsTranslatedBulletin_WhenPublished`, `FetchAsync_Throws_WhenHostIsUnreachable` e `FetchAsync_Throws_WhenRequestTimesOut`: anche rete assente e timeout rendono la fonte non disponibile. Il caso errore del server o JSON non valido è diviso in due test.
- [X] T041 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Sources/Euregio/CaamlBulletinSource.cs` e `EuregioOptions.cs`. Suite verde.

### Infrastructure: micro-regioni EAWS (research R5)

- [X] T042 [P] Scrivere a mano `backend/tests/Valanghe.Infrastructure.Tests/Fixtures/EawsRegions/micro-regions.geojson.json`: tre poligoni quadrati semplici, uno dei quali con `end_date` nel passato (proprietà `id`, `start_date`, `end_date`, come nel tag v9.6.0 di eaws-regions).
  Esito: quattro poligoni, perché il filtro si prova in entrambi i versi: uno scaduto (`end_date` passata) e uno non ancora in vigore (`start_date` futura).
- [X] T043 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/EawsRegions/EawsMicroRegionSourceTests.cs`, un test alla volta: `FetchAsync_RequestsOneFilePerConfiguredPrefix`, `FetchAsync_SkipsPolygonsNotInForce` (`end_date` passata o `start_date` futura), `FetchAsync_Throws_OnServerError`.
  Esito: aggiunto `FetchAsync_ReturnsRegionsWithDataVersion`. L'errore del server si propaga come `HttpRequestException`; lo intercetta il worker (T053).
- [X] T044 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Sources/EawsRegions/EawsMicroRegionSource.cs` e `EawsRegionsOptions.cs` (GeoJSON4STJ). Suite verde.
  Esito: la sorgente non usa GeoJSON4STJ. Legge il file con DTO `System.Text.Json` e conserva la geometria come testo GeoJSON grezzo (`JsonElement.GetRawText()`). Le geometrie NTS servono solo al locator. La data "oggi" del filtro viene da `TimeProvider`.
- [X] T045 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/EawsRegions/MicroRegionLocatorTests.cs`, un test alla volta: `TryLocate_ReturnsRegionContainingPoint`, `TryLocate_ReturnsFalse_OutsideAllRegions`, `TryLocate_LoadsRegionsFromRepositoryOnce`.
  Esito: i test si chiamano `LocateAsync_*` (vedi T046). Aggiunto `LocateAsync_LoadsAgain_WhenRegionsWereNotStoredYet`: un indice vuoto non resta in memoria, perché la prima richiesta può arrivare prima che le micro-regioni siano salvate.
- [X] T046 [Green + Refactor] Creare la porta `backend/src/Valanghe.Application/Regions/IMicroRegionLocator.cs` (`TryLocate(GeoPoint, out MicroRegionId)`) e implementare `backend/src/Valanghe.Infrastructure/Sources/EawsRegions/MicroRegionLocator.cs` (`STRtree` di NetTopologySuite, caricato in modo pigro dal repository). Suite verde.
  Esito: la porta è asincrona, `Task<MicroRegionLookup> LocateAsync(GeoPoint, CancellationToken)`, con il risultato chiuso `MicroRegionLookup.Found` / `OutsideCoverage`. Il caricamento pigro passa dal repository, che è asincrono: un `TryLocate` sincrono con `out` avrebbe obbligato a bloccare su codice async. `IMicroRegionRepository` ha ora `GetAllAsync`.

### Infrastructure: persistenza (research R12)

- [X] T047 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Persistence/BulletinRepositoryTests.cs` (PostgreSQL con Testcontainers, fixture esistente): `SaveAsync_ThenFindAsync_RoundTripsTheWholeAggregate` (previsioni, gradi, problemi, fasce con `treeline`, periodi). Stub dopo l'errore di compilazione. Vedere fallire.
  Esito: per il round trip, `Bulletin` conserva ora `Source` e `RegionForecast` conserva `RegionName`. Ogni test usa un database nuovo nello stesso container (`IsolatedDatabase`).
- [X] T048 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Persistence/ValangheDbContext.cs`, `Persistence/Configurations/BulletinConfiguration.cs` (tabella `bulletins`, `forecasts` come complex type `ToJson()`; colonne e vincoli di `data-model.md` → persistenza `bulletins`) e `backend/src/Valanghe.Infrastructure/Repositories/BulletinRepository.cs`. Nel test lo schema si crea con `Database.MigrateAsync()` dopo T057; fino ad allora con `EnsureCreatedAsync()`. Suite verde.
  Esito: EF non mappa le classi del Domain ma record di persistenza in Infrastructure (`BulletinRecord`, `MicroRegionRecord`). `forecasts` è una colonna `jsonb` scritta da DTO espliciti (`ForecastData`), non un complex type `ToJson()`: così il Domain non subisce vincoli EF. Colonne e vincolo unico sono quelli di data-model.md. I repository ricevono `IDbContextFactory<ValangheDbContext>`, quindi possono essere singleton come il locator.
- [X] T049 [Red] Aggiungere `SaveAsync_ReplacesBulletinWithSameSourceAndDate` (vincolo unico `source_name` + `validity_date`). Vedere fallire.
- [X] T050 [Green + Refactor] Gestire la sostituzione in `BulletinRepository.SaveAsync`. Suite verde.
  Esito: la sostituzione cancella la riga con la stessa fonte e data e inserisce la nuova, in una transazione.
- [X] T051 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Persistence/MicroRegionRepositoryTests.cs`, un test alla volta: `SaveAllAsync_ThenGetAllAsync_RoundTripsGeometries`, `HasAnyAsync_IsFalse_ForEmptyTable`.
  Esito: il metodo si chiama `AnyAsync`, come nella porta di T036.
- [X] T052 [Green + Refactor] Implementare `Persistence/Configurations/MicroRegionConfiguration.cs` (tabella `micro_regions`, `data-model.md` → persistenza `micro_regions`) e `backend/src/Valanghe.Infrastructure/Repositories/MicroRegionRepository.cs`. Suite verde.
  Esito: la colonna `acquired_at` non c'è, perché nessun comportamento la legge (YAGNI). Si aggiunge quando servirà.

### Infrastructure: servizio in background e registrazioni (research R2)

- [X] T053 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Ingestion/BulletinIngestionWorkerTests.cs` con `FakeTimeProvider` e servizi applicativi finti, un test alla volta: `ExecuteAsync_LoadsRegionsAndIngestsAtStart`, `ExecuteAsync_IngestsAgainAfterInterval`, `ExecuteAsync_KeepsRunning_WhenAnIngestionFails`.
  Esito: i servizi applicativi sono quelli reali su porte finte (`Ingestion/IngestionFakes.cs`), così il test verifica anche l'orchestrazione regioni → bollettini.
- [X] T054 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Ingestion/BulletinIngestionWorker.cs` (`BackgroundService`, scope per giro, intervallo da `IngestionOptions`) e `IngestionOptions.cs`. Suite verde.
  Esito: niente scope per giro. Repository e locator usano `IDbContextFactory` e sono singleton, quindi il worker riceve direttamente i servizi applicativi. Intervallo con `PeriodicTimer` sul `TimeProvider`; un giro fallito viene loggato e si riprova al successivo.
- [X] T055 [Red] Aggiungere in `backend/tests/Valanghe.Infrastructure.Tests/DependencyInjectionTests.cs`, uno alla volta: `AddInfrastructure_RegistersBulletinAndRegionPorts`, `AddInfrastructure_RegistersIngestionWorker`, `AddInfrastructure_ConfiguresHttpClientsWithUserAgentAndTimeout`.
  Esito: aggiunto `AddInfrastructure_BindsIngestionInterval`: senza il binding l'intervallo vale zero e il timer non parte.
- [X] T056 [Green + Refactor] Aggiornare `backend/src/Valanghe.Infrastructure/DependencyInjection.cs`: `AddDbContext` (Npgsql), repository, sorgenti con `AddHttpClient` tipizzati, locator singleton, servizi applicativi, worker, opzioni. Estrarre metodi privati per area. Suite verde (compresi i test della feature 001).
  Esito: `AddDbContextFactory` al posto di `AddDbContext`; User-Agent e timeout su tutti i client con `ConfigureHttpClientDefaults`. Nei test dell'API l'host toglie il worker (`TestHostTests`), così nessun test interroga le fonti reali o un database locale.
- [X] T057 Generare la prima migrazione dalla shell (eccezione del Principio IV): `dotnet ef migrations add InitialBulletinsAndRegions --project backend/src/Valanghe.Infrastructure --startup-project backend/src/Valanghe.Api --output-dir Persistence/Migrations`. Non modificarla a mano. Passare i test di T047–T052 a `MigrateAsync()` ed eseguirli: devono restare verdi.
  Esito: in `.editorconfig` la cartella `Migrations` è `generated_code = true`, perché gli analizzatori (CA1861, IDE0161) bloccavano la build di codice che non si modifica a mano.
- [X] T058 [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Persistence/DatabaseMigratorTests.cs`: `StartAsync_AppliesMigrations_WhenMigrateOnStartupIsEnabled` (le tabelle `bulletins` e `micro_regions` esistono). Vedere fallire.
  Esito: il test si chiama `StartAsync_AppliesMigrations`; l'attivazione da configurazione è verificata in `DependencyInjectionTests` (`…RegistersDatabaseMigrator_WhenMigrateOnStartupIsEnabled`, `…DoesNotRegisterDatabaseMigrator_ByDefault`).
- [X] T059 [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Persistence/DatabaseMigrator.cs` (`IHostedService`, attivo solo con `Database:MigrateOnStartup`) e registrarlo in `AddInfrastructure`. Suite verde.
  Esito: registrato prima del worker, così lo schema esiste al primo giro. Le factory dei test dell'API impostano `Database:MigrateOnStartup` a `false`.

### Architettura (regole rinviate dalla feature 001, research R14)

- [X] T060 [Red/caratterizzazione] Aggiornare `backend/tests/Valanghe.ArchitectureTests/ArchitectureFixture.cs` per caricare anche gli assembly di Domain e Application, e aggiungere in `LayerDependencyTests.cs`, uno alla volta:
  - `Domain_DoesNotDependOnOtherLayers` (Application, Infrastructure, Api);
  - `Domain_DoesNotDependOnFrameworks` (EF Core, Npgsql, NetTopologySuite, SkiaSharp, ASP.NET Core);
  - `Application_DoesNotDependOnInfrastructureOrApi`;
  - `BulletinsContext_DoesNotDependOnRoutesContext`;
  - `GeographyKernel_DoesNotDependOnBoundedContexts` (Bulletins, Regions, Routes).
  
  Sono vincoli già rispettati: passano subito e si registrano come caratterizzazioni. Se uno fallisce, si corregge il codice di produzione (Green), non la regola.

**Checkpoint**: `dotnet test backend/Valanghe.slnx` verde. Con `npm run dev`, nel database compaiono le micro-regioni e il bollettino di oggi (quickstart, scenario 2, prima parte). Voce della fase in `PROJECT_DOCUMENTATION.md`.

---

## Phase 3: User Story 1 - Disegnare un percorso e vedere dove incrocia il pericolo del giorno (Priority: P1) 🎯 MVP

**Goal**: scelta della data, disegno del percorso, valutazione di ogni tratto con spiegazione, fonte e validità, riepilogo (FR-005…FR-022, SC-001…SC-006, SC-008, SC-009).

**Independent Test**: [quickstart.md](./quickstart.md), scenari 3–7. Con un bollettino noto (neve ventata su N, NE, E sopra 2200 m), un percorso su un pendio NE di 35° a 2400 m risulta "critico" con la spiegazione del problema; un tratto pianeggiante a 1800 m risulta "nessuna corrispondenza".

### Domain: Routes

- [X] T061 [P] [US1] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Routes/PlannedRouteTests.cs`, un test alla volta:
  - `Constructor_ThrowsRouteTooShort_WithFewerThanTwoPoints` (`data-model.md` → `PlannedRoute.Points`, `RouteValidationException.ErrorCode`);
  - `Constructor_ThrowsRouteTooLong_Beyond30Km`;
  - `Length_SumsDistancesBetweenPoints`;
  - `Segments_AreAtMost50Meters` (`data-model.md` → `RouteSegment.Length`);
  - `Segments_SplitEachLegIntoEqualParts`;
  - `Segments_HaveProgressiveIndexAndDistanceFromStart` (`data-model.md` → `RouteSegment.Index`, `RouteSegment.DistanceFromStart`);
  - `Segments_ExposeMidpoint`.
- [X] T062 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Routes/RouteValidationException.cs`, `RouteSegment.cs` e `PlannedRoute.cs` (`data-model.md` → `PlannedRoute.OutingDate`, `PlannedRoute.Points`, `RouteValidationException.ErrorCode`, `RouteSegment.Index`, `RouteSegment.Start`, `RouteSegment.End`, `RouteSegment.Midpoint`, `RouteSegment.DistanceFromStart`, `RouteSegment.Length`; costanti con nome 50 m e 30 000 m). Suite verde.
  - Esito: `Segments_SplitEachLegIntoEqualParts` è passato subito (caratterizzazione: la suddivisione in parti uguali era già il Green minimo di `Segments_AreAtMost50Meters`). Le coordinate dei tratti si interpolano linearmente, errore sotto il metro su lati di pochi km. `PlannedRoute.OutingDate` non è ancora esposto: nessun test lo richiede.
- [X] T063 [P] [US1] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Routes/OutingDatePolicyTests.cs`, un test alla volta: `AllowedDates_AreTodayAndTomorrow`, `EnsureAllowed_ThrowsOutingDateNotAllowed_ForOtherDates`, `ProposedDate_IsTomorrow_WhenItsBulletinIsPublished`, `ProposedDate_IsToday_Otherwise`.
- [X] T064 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Routes/OutingDatePolicy.cs`. Suite verde.
  - Esito: classe statica (servizio di dominio puro). `ProposedDate_IsToday_Otherwise` è una caratterizzazione: Probity ha richiesto il ramo sul flag già nel Green del test precedente.
- [X] T065 [P] [US1] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Routes/SegmentAssessmentTests.cs`, un test alla volta: `Assessed_HasLevelOfAssessment`, `Unavailable_HasDataUnavailableLevelAndReason`, `Constructor_Throws_WithBothOrNeitherAssessmentAndReason` (`data-model.md` → `SegmentAssessment.Assessment`, `SegmentAssessment.Unavailability`).
- [X] T066 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Routes/UnavailabilityReason.cs` e `SegmentAssessment.cs` (`data-model.md` → `SegmentAssessment.Segment`, `SegmentAssessment.RegionId`, `SegmentAssessment.RegionName`, `SegmentAssessment.Terrain`, `SegmentAssessment.Assessment`, `SegmentAssessment.Unavailability`). Suite verde.
  - Esito: costruttore privato e due metodi factory, `Assessed` e `Unavailable`. Così "valutazione e motivo entrambi presenti o entrambi assenti" non è rappresentabile, e `Constructor_Throws_WithBothOrNeitherAssessmentAndReason` non si può scrivere: l'invariante è garantito dal tipo. `AttentionLevel.DataUnavailable` è stato aggiunto qui (mancava dalla fase 2). `RegionId`, `RegionName` e gli altri motivi di `UnavailabilityReason` arrivano con i test dell'Application (T071).
- [X] T067 [P] [US1] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Routes/RouteSummaryTests.cs`, un test alla volta: `From_SumsOnlyPositiveElevationDifferences`, `From_ReturnsMaxElevation`, `From_ReturnsHighestDangerLevel`, `From_CountsSegmentsForEveryLevel` (tutte e 4 le chiavi), `From_HasNoMaxElevationOrDanger_WhenNoSegmentHasData`.
- [X] T068 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Routes/RouteSummary.cs` (`data-model.md` → `RouteSummary.LengthMeters`, `RouteSummary.AscentMeters`, `RouteSummary.MaxElevationMeters`, `RouteSummary.HighestDangerLevel`, `RouteSummary.CountsByLevel`). Suite verde.
  - Esito: aggiunto `From_KeepsRouteLength`, perché `RouteSummary.LengthMeters` non era coperto da nessun test della lista. Il dislivello considera solo i tratti con quota nota, nell'ordine del percorso.

### Application: valutazione e date (research R9, R11)

- [X] T069 [US1] [Red] Creare `backend/tests/Valanghe.Application.Tests/Routes/RouteAssessmentServiceTests.cs` con porte finte (`InMemoryBulletinRepository`, `FakeMicroRegionLocator`, `FakeTerrainModel`) e `FakeTimeProvider`. Primo test: `AssessAsync_ClassifiesEachSegmentWithItsRegionForecast` (uno critico, uno nessuna corrispondenza). Stub di `ITerrainModel` e del servizio dopo l'errore di compilazione. Vedere fallire.
- [X] T070 [US1] [Green + Refactor] Creare `backend/src/Valanghe.Application/Routes/ITerrainModel.cs` (`GetElevationsAsync(IReadOnlyList<GeoPoint>)` → quote, con dato mancante esplicito), `RouteAssessment.cs` e `RouteAssessmentService.cs`: costruisce `PlannedRoute`, per ogni tratto chiede le 9 quote della griglia (`ElevationGrid.SamplePointsAround`, passo 10 m) in un'unica chiamata, localizza la micro-region e chiama `RegionForecast.Assess`. Suite verde.
- [X] T071 [US1] [Red] Aggiungere, uno alla volta:
  - `AssessAsync_MarksAllSegmentsNoValidBulletin_WhenBulletinIsMissing`;
  - `AssessAsync_MarksAllSegmentsNoValidBulletin_WhenBulletinHasExpired` (oggi dopo `ValidUntil`);
  - `AssessAsync_UsesBulletinPublishedBeforeItsValidityStarts` (bollettino di domani pubblicato alle 16:30, richiesta alle 16:45);
  - `AssessAsync_MarksRegionNotCovered_WhenPointIsOutsideRegions`;
  - `AssessAsync_MarksRegionNotCovered_WhenBulletinHasNoForecastForRegion`;
  - `AssessAsync_MarksNoRating_WhenForecastIsUnrated`;
  - `AssessAsync_MarksNoRating_WhenNoRatingCoversSegmentElevation`;
  - `AssessAsync_MarksTerrainMissing_WhenAnElevationIsMissing`;
  - `AssessAsync_Throws_WhenOutingDateIsNotAllowed`;
  - `AssessAsync_ReturnsSummaryAndBulletinInfo`;
  - `AssessAsync_ListsAttributionsOfCrossedRegionsAndTerrain`.
- [X] T072 [US1] [Green + Refactor] Completare `RouteAssessmentService` (`data-model.md` → `RouteAssessment.OutingDate`, `RouteAssessment.Bulletin`, `RouteAssessment.Segments`, `RouteAssessment.Summary`, `RouteAssessment.Attributions`). Un ciclo per test. Suite verde.
  - Esito:
    - `ITerrainModel` restituisce `double?` per punto (null = dato mancante) ed espone `Attribution`. Le 9 quote di tutti i tratti si chiedono in un'unica chiamata.
    - La data di oggi è quella di `Europe/Rome`, estratta in `Application/Bulletins/BulletinCalendar.cs` e condivisa con `BulletinIngestionService`.
    - Ordine dei motivi per tratto: micro-region non coperta, poi terreno mancante, poi nessun grado (il grado dipende dalla quota).
    - `RouteAssessment.Bulletin` è il `Bulletin` del dominio; i metadati li sceglie l'Api.
    - `SegmentAssessment.RegionId`/`RegionName` sono arrivati con il test aggiuntivo `AssessAsync_OmitsAttributionsOfRegionsNotCrossed`, che triangola le attribuzioni.
    - Le attribuzioni contengono i servizi valanghe e il terreno. L'attribuzione della mappa resta al frontend, che la conosce già per Leaflet.
    - `AssessAsync_UsesBulletinPublishedBeforeItsValidityStarts` e `AssessAsync_MarksNoRating_WhenNoRatingCoversSegmentElevation` sono passati subito (caratterizzazioni).
- [X] T073 [US1] [Red] Creare `backend/tests/Valanghe.Application.Tests/Routes/OutingDatesServiceTests.cs`, un test alla volta: `GetAsync_ReturnsTodayAndTomorrowWithBulletinInfo`, `GetAsync_ProposesTomorrow_WhenItsBulletinIsPublished`, `GetAsync_MarksBulletinExpired_FromValidUntil`.
- [X] T074 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Application/Routes/OutingDatesService.cs` (usa `OutingDatePolicy`). Suite verde.
  - Esito: risultato `OutingDates(ProposedDate, Dates)` con `OutingDateOption(Date, Bulletin?, IsBulletinExpired)` in `Application/Routes/OutingDates.cs`. Suite completa del backend 213/213.

### Infrastructure: terreno Mapterhorn (research R6)

- [X] T075 [P] [US1] [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/Mapterhorn/TerrariumTileTests.cs`, un test alla volta:
  - `ElevationAt_DecodesTerrariumPixel` (immagine 2×2 generata con SkiaSharp nel test, codificata in WebP senza perdita);
  - `ElevationAt_InterpolatesBilinearly`;
  - `TileCoordinates_ForPoint_ReturnsTileAndPixel` (formula Web Mercator, zoom 14, tile 512 px).
- [X] T076 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Sources/Mapterhorn/TerrariumTile.cs` (decodifica SkiaSharp in una matrice di quote) e `TileCoordinates.cs`. Suite verde.
  - Esito:
    - Il valore di un pixel vale al suo centro e l'interpolazione bilineare usa i quattro centri più vicini, con i bordi bloccati.
    - Il test di `TileCoordinates` sta in `TileCoordinatesTests.cs`; i valori attesi sono calcolati a parte con la formula Web Mercator.
    - Le immagini di prova sono generate da `TerrariumImages` (WebP senza perdita via SkiaSharp).
- [X] T077 [US1] [Red] Creare `backend/tests/Valanghe.Infrastructure.Tests/Sources/Mapterhorn/MapterhornTerrainModelTests.cs` con `HttpMessageHandler` finto che serve tile generate nel test, un test alla volta:
  - `GetElevationsAsync_ReturnsElevationOfEachPoint`;
  - `GetElevationsAsync_DownloadsEachTileOnce` (punti nella stessa tile);
  - `GetElevationsAsync_ReusesCachedTiles` (seconda chiamata senza richieste HTTP);
  - `GetElevationsAsync_ReturnsMissing_WhenTileIsNotFound`;
  - `GetElevationsAsync_SendsConfiguredUserAgent`.
- [X] T078 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Infrastructure/Sources/Mapterhorn/MapterhornTerrainModel.cs` e `TerrainOptions.cs` (`IMemoryCache` con limite di `CacheSizeTiles`; tile scaricate in parallelo) e registrarlo in `AddInfrastructure` con il suo test in `DependencyInjectionTests.cs` (`AddInfrastructure_RegistersTerrainModel`, prima Red). Suite verde.
  - Esito:
    - `GetElevationsAsync_SendsConfiguredUserAgent` non è stato scritto: il modello usa il client tipizzato, che riceve lo User-Agent dai default già verificati da `AddInfrastructure_ConfiguresHttpClientsWithUserAgentAndTimeout`.
    - Test aggiunti:
      - `GetElevationsAsync_DownloadsTilesInParallel` per il download parallelo: il server finto trattiene le risposte e registra la concorrenza massima;
      - `Attribution_CreditsMapterhornAndItsSources` per l'attribuzione;
      - `AddInfrastructure_LimitsTerrainTileCacheToConfiguredSize` per il limite della cache.
    - Il client tipizzato è transient, quindi la cache delle tile è un `IMemoryCache` singleton con chiave (`terrain-tiles`) e `SizeLimit = CacheSizeTiles`. È separata dalla cache dell'applicazione e ogni tile occupa 1.
    - Solo il 404 diventa "dato mancante"; gli altri errori HTTP si propagano.

### Api: endpoint ([contracts/openapi.yaml](./contracts/openapi.yaml), research R11)

- [X] T079 [US1] [Red] Creare `backend/tests/Valanghe.Api.Tests/Outings/OutingDatesEndpointTests.cs` con una factory che sostituisce repository e `TimeProvider`: `GetOutingDates_ReturnsTwoDatesAndProposedDate` (forma del contratto `OutingDates`). Vedere fallire (404).
- [X] T080 [US1] [Green + Refactor] Implementare `backend/src/Valanghe.Api/Dtos/OutingDatesDto.cs`, `BulletinInfoDto.cs` e `backend/src/Valanghe.Api/Controllers/OutingDatesController.cs`. Suite verde.
  - Esito:
    - `OutingDateDto` è in un file a sé.
    - Il link al bollettino originale (`https://avalanche.report/bulletin/{data}`) è `BulletinSource.BulletinPageFor`, spostato nel dominio durante il refactor.
    - L'impostazione `Sources:Euregio:SourceUrl` di `appsettings.json` resta inutilizzata.
    - I servizi applicativi sono registrati in `Program.cs`.
- [X] T081 [US1] [Red] Creare `backend/tests/Valanghe.Api.Tests/Outings/RouteAssessmentsEndpointTests.cs` con porte sostituite (bollettino noto, locator e terreno finti): `PostRouteAssessment_Returns200WithClassifiedSegments` (forma del contratto `RouteAssessment`, senza `equipment`). Vedere fallire (404).

  **Deviazione temporanea dal contratto:** in US1 la risposta non include ancora `equipment`, che il contratto rende obbligatorio. La chiude T128 in US2; fino ad allora non si rilascia l'API da sola.
- [X] T082 [US1] [Green + Refactor] Implementare in `backend/src/Valanghe.Api/Dtos/` i DTO di richiesta e risposta (`RouteAssessmentRequestDto`, `GeoPointDto`, `RouteAssessmentDto`, `SegmentAssessmentDto`, `TerrainDto`, `DangerLevelDto`, `AvalancheProblemDto`, `ElevationBandDto` con `treeline`, `RouteSummaryDto`; `SegmentAssessmentDto` con `dangerLevelPeriod`) e il loro mapping, e `backend/src/Valanghe.Api/Controllers/RouteAssessmentsController.cs`. Enum in camelCase come nel contratto. Suite verde.
  - Esito:
    - Le esposizioni sono stringhe ("NE"): la policy camelCase degli enum le scriverebbe "nE".
    - `countsByLevel` è un `CountsByLevelDto` con proprietà esplicite.
    - I limiti di quota di `ElevationBandDto` sono `object?` (intero, "treeline" o null).
    - `RouteAssessmentService` è transient perché dipende dal client tipizzato del terreno.
    - Probity ha chiesto di procedere un passo alla volta: la build, poi il 404, poi il servizio non registrato.
- [X] T083 [US1] [Red] Aggiungere in `RouteAssessmentsEndpointTests.cs`, uno alla volta, le risposte 400 `application/problem+json` con `errorCode`: `route-too-short`, `route-too-long`, `outing-date-not-allowed`, `invalid-coordinates`.
- [X] T084 [US1] [Green + Refactor] Tradurre `RouteValidationException` in ProblemDetails 400 con `errorCode` (gestore dedicato in `backend/src/Valanghe.Api/ErrorHandling/`), e validare le coordinate del DTO. Un ciclo per codice. Suite verde.
  - Esito:
    - `RouteValidationExceptionHandler` (un `IExceptionHandler`) scrive un ProblemDetails 400 con `type` `https://valanghe.local/problems/{errorCode}`, `detail` ed `errorCode`.
    - `route-too-long` e `outing-date-not-allowed` sono passati subito (caratterizzazioni): passano dallo stesso gestore di `route-too-short`.
    - `invalid-coordinates`: `GeoPointDto.ToGeoPoint` traduce il rifiuto di `GeoPoint`, che conosce i limiti delle coordinate.
- [X] T085 [US1] [Red] Aggiungere in `backend/tests/Valanghe.Api.Tests/OpenApi/OpenApiDocumentTests.cs`: `OpenApiDocument_DescribesOutingEndpoints` (percorsi `/api/outing-dates` e `/api/route-assessments`, risposta 400). Vedere fallire, oppure registrarlo come caratterizzazione. Lo schema `equipment` si verifica solo dopo T129 (deviazione di T081).
- [X] T086 [US1] [Green + Refactor] Completare gli attributi `ProducesResponseType` dei controller perché il documento rispetti il contratto. Suite verde.
  - Esito: il test falliva sulla risposta 400 mancante. Aggiunto `ProducesResponseType<ProblemDetails>(400, "application/problem+json")`. Suite backend 233/233.

### Frontend: client API e testi ([contracts/ui-route-planner.md](./contracts/ui-route-planner.md))

- [X] T087 [P] [US1] [Red] Creare `frontend/src/features/route-planner/api/fetchOutingDates.test.ts`: `returns dates and proposed date on 200`, poi `throws a typed error on network failure or invalid body`. Un test alla volta.
- [X] T088 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/api/types.ts` (tipi del contratto OpenAPI) e `fetchOutingDates.ts`. Suite verde.
  - Esito:
    - L'errore di rete e il corpo non valido sono due test separati (Probity ammette un test per scrittura).
    - Entrambi lanciano `OutingDatesUnavailableError`.
    - `types.ts` cresce con i test: contiene solo i tipi che i test usano già. Segmenti e riepilogo arrivano con i formattatori e i componenti.
- [X] T089 [P] [US1] [Red] Creare `frontend/src/features/route-planner/api/assessRoute.test.ts`, un test alla volta: `posts date and points and returns the assessment`, `returns the errorCode of a 400 problem`, `returns a generic failure on network error or 5xx`, `forwards an AbortSignal`.
- [X] T090 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/api/assessRoute.ts` (risultato tipizzato, senza eccezioni verso i componenti). Suite verde.
  - Esito:
    - Il risultato è `assessed`, `rejected` (con `errorCode`) oppure `failed`.
    - L'errore di rete e il 5xx sono due test separati.
    - Senza segnale `fetch` riceve `null`, perché `exactOptionalPropertyTypes` non accetta `undefined`.
- [X] T091 [P] [US1] [Red] Creare `frontend/src/features/route-planner/formatting/formatting.test.ts`, un test alla volta (testi del contratto UI):
  - `formatDangerLevel` → "3 – marcato";
  - `formatAspects` → etichette italiane ("N, NE, SO");
  - `formatElevationBand` → "sopra i 2200 m", "sotto i 1800 m", "tra 1800 e 2400 m", "sopra il limite del bosco", "a tutte le quote";
  - `formatProblemType` → "Neve ventata", …;
  - `formatDistanceKm` → "km 1,2";
  - `formatUnavailability` → i testi della tabella "Dati non disponibili";
  - `formatLevel` → "Critico", "Da valutare", "Nessuna corrispondenza", "Dati non disponibili".
- [X] T092 [US1] [Green + Refactor] Implementare i moduli in `frontend/src/features/route-planner/formatting/` (un file per concetto). Suite verde.
  - Esito:
    - I moduli sono `dangerLevel`, `aspects` (con `formatAspect`), `elevationBand`, `problemType`, `distance`, `unavailability` e `level`.
    - Ogni valore delle enumerazioni ha il suo test (Probity ammette un test per scrittura).
    - Test aggiunto: una fascia tra il limite del bosco e una quota diventa "tra il limite del bosco e i 2600 m". Il formato CAAML la ammette e altrimenti uscirebbe "tra treeline e 2600 m".
- [X] T093 [P] [US1] [Red] Creare `frontend/src/features/route-planner/flaggedSegments.test.ts`, un test alla volta: `keeps only critical and toEvaluate segments in order`, `merges adjacent segments with same level and explanation`, `reports start and end distance of merged groups`.
- [X] T094 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/flaggedSegments.ts`. Suite verde.
  - Esito:
    - Due tratti hanno "la stessa spiegazione" se coincidono livello, micro-regione, grado e parte della giornata del grado, problemi e i tre indicatori (`dangerVariesDuringDay`, `usesTreelineEstimate`, `isDiffuseHighDanger`).
    - Il terreno non conta, perché cambia a ogni tratto di 50 m.
    - Si uniscono solo tratti consecutivi. Lo fissa un test di caratterizzazione aggiunto, passato subito.

### Frontend: stato del disegno e valutazione

- [X] T095 [P] [US1] [Red] Creare `frontend/src/features/route-planner/routeDraftReducer.test.ts`, un test alla volta: `addPoint appends`, `undoLastPoint removes the last`, `movePoint replaces a point`, `removePoint removes by index`, `clear empties the route`, `setDate changes the outing date`.
- [X] T096 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/routeDraftReducer.ts`. Suite verde.
- [X] T097 [US1] [Red] Creare `frontend/src/features/route-planner/useRouteAssessment.test.tsx` con timer simulati, un test alla volta:
  - `does not request with fewer than two points`;
  - `requests 500 ms after the last change` (FR-015);
  - `aborts the previous request when the route changes`;
  - `exposes the 400 errorCode and the generic failure`.
- [X] T098 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/useRouteAssessment.ts` (costante con nome per i 500 ms). Suite verde.
  - Esito:
    - Lo stato è `tooFewPoints`, `assessing` oppure il risultato dell'API (`assessed`, `rejected`, `failed`).
    - Il risultato è legato al percorso da cui è nato: dopo una modifica lo stato torna `assessing`. L'esito di una richiesta annullata (che `assessRoute` riporta come `failed`) non arriva mai all'utente.
    - Test aggiunti per lo stato `assessing` e per l'esito di una richiesta annullata.
    - L'errore 400 e il fallimento generico sono due test, passati subito (caratterizzazioni): il hook inoltra il risultato così com'è.
    - La costante dei 500 ms si chiama `ASSESSMENT_DEBOUNCE_MS`.

### Frontend: componenti

- [X] T099 [P] [US1] [Red] Creare `frontend/src/features/route-planner/components/OutingDatePicker.test.tsx`, un test alla volta: `renders a radiogroup named "Data dell'uscita" with today and tomorrow`, `selects the proposed date`, `shows "Bollettino non ancora disponibile" for a date without bulletin`, `calls onChange on selection`.
- [X] T100 [US1] [Green + Refactor] Implementare `OutingDatePicker.tsx`. Suite verde.
  - Esito: il gruppo è un `fieldset` con `role="radiogroup"` e la legenda come nome. Le etichette "Oggi" e "Domani" seguono l'ordine delle date, e il giorno si formatta in UTC perché la data non ha orario.
- [X] T101 [P] [US1] [Red] Creare `components/BulletinInfo.test.tsx`, un test alla volta: `shows source link, license, publication and validity`, `shows "Bollettino scaduto" only when expired`, `states that the assessment is not an official publication`.
- [X] T102 [US1] [Green + Refactor] Implementare `BulletinInfo.tsx`. Suite verde.
  - Esito: date e ore sono nel fuso Europe/Rome ("21 dicembre alle ore 17:00"). La sezione è una `region` che prende il nome dal titolo "Bollettino".
- [X] T103 [P] [US1] [Red] Creare `components/PointList.test.tsx`, un test alla volta: `lists points with coordinates`, `"Sposta al centro della mappa" calls onMoveToCenter with the index`, `"Rimuovi" calls onRemove`, `route commands call undo and clear`.
- [X] T104 [US1] [Green + Refactor] Implementare `PointList.tsx` (lista dei punti e comandi del percorso). Suite verde.
  - Esito:
    - Le coordinate hanno 5 decimali con il punto ("46.50000, 11.30000"): la virgola decimale si confonderebbe con quella che separa latitudine e longitudine.
    - Il test dei comandi copre anche "Aggiungi punto al centro", che il contratto UI mette nello stesso gruppo.
- [X] T105 [P] [US1] [Red] Creare `components/AssessmentStatus.test.tsx`: un test per ogni riga della tabella "Messaggi di stato" del contratto UI, in una regione `aria-live="polite"`. Un test alla volta.
- [X] T106 [US1] [Green + Refactor] Implementare `AssessmentStatus.tsx`. Suite verde.
  - Esito:
    - Test aggiunto: un rifiuto diverso da `route-too-long` (per esempio la data non più ammessa dopo la mezzanotte) mostra il messaggio di errore generico.
    - Per la valutazione pronta, il riepilogo (`RouteSummary`) ora è tipizzato in `types.ts`.
- [X] T107 [P] [US1] [Red] Creare `components/Legend.test.tsx`: `shows a sample and label for each attention level` (la resa di linea del contratto si espone come attributi testabili, es. `data-line-style`). Vedere fallire.
- [X] T108 [US1] [Green + Refactor] Implementare `Legend.tsx` e `frontend/src/features/route-planner/levelStyles.ts` (colore, spessore e tratteggio per livello, condivisi con la mappa). Suite verde.
  - Esito:
    - I campioni sono linee SVG con `data-line-style` (`thick-solid`, `medium-long-dash`, `thin-solid`, `thin-dotted`).
    - Colori: rosso scuro `#9b1c1c`, arancione `#c2410c`, blu `#1d4ed8`, grigio `#4b5563`, tutti con contrasto ≥ 3:1 su sfondo chiaro.
    - Il contrasto sulla mappa vera si verifica con axe negli end-to-end.
- [X] T109 [P] [US1] [Red] Creare `components/RouteSummary.test.tsx`: `shows length, ascent, max elevation and highest danger`, poi `shows counts per level`. Un test alla volta.
- [X] T110 [US1] [Green + Refactor] Implementare `RouteSummary.tsx`. Suite verde.
  - Esito:
    - Con quota massima e grado sconosciuti (tutti i tratti senza dati) quelle parti del riepilogo non compaiono. Lo fissa un test di caratterizzazione.
    - `formatKilometers` è estratto in `formatting/distance.ts` e riusato da `formatDistanceKm`.
- [X] T111 [P] [US1] [Red] Creare `components/FlaggedSegments.test.tsx`, un test alla volta (contratto UI, "Tratti segnalati"):
  - `lists flagged groups with level, distance and region`;
  - `shows terrain, danger at elevation and each matched problem`;
  - `shows the day period of the danger level when it is not all day` ("3 – marcato (nel pomeriggio)");
  - `adds the treeline, day-period, diffuse-danger and gentle-slope notes when flagged`;
  - `"Mostra sulla mappa" calls onShowOnMap with the group`;
  - `shows the no-flagged-segments message`;
  - `shows the out-of-coverage message when every segment is regionNotCovered`.
- [X] T112 [US1] [Green + Refactor] Implementare `FlaggedSegments.tsx` (usa `flaggedSegments.ts` e i formattatori). Suite verde.
  - Esito:
    - Il test delle note è diviso in quattro, uno per nota: limite del bosco, pericolo diffuso, terreno poco ripido, parte della giornata di ogni problema.
    - Nuovo formattatore `formatting/dayPeriod.ts`: "in mattinata" / "nel pomeriggio".
    - Un gruppo mostra la spiegazione del suo primo tratto: i tratti uniti hanno la stessa spiegazione per costruzione.
    - Il terreno mostrato è quello del primo tratto. Quota e pendenza possono variare dentro il gruppo, perché il terreno non entra nella chiave di unione.
- [X] T113 [P] [US1] [Red] Creare `components/AssessmentNotes.test.tsx`: `shows the limit about slopes above the route` e `shows attributions of regions, terrain and map`. Un test alla volta.
- [X] T114 [US1] [Green + Refactor] Implementare `AssessmentNotes.tsx`. Suite verde.
  - Esito:
    - Le attribuzioni della risposta (servizi valanghe, terreno) sono seguite da quella della mappa.
    - L'attribuzione della mappa compare anche qui, non solo nel controllo di Leaflet: resta visibile mentre la mappa si sta ancora caricando.

### Frontend: mappa e composizione (research R13)

- [X] T115 [US1] [Red] Scrivere i test della mappa, uno alla volta. Clic e trascinamento sono difficili da simulare in jsdom con Leaflet: la loro logica sta in moduli puri, e la mappa li collega soltanto.
  - `frontend/src/features/route-planner/map/mapEventHandlers.test.ts`:
    - `map click calls onAddPoint with the clicked coordinates`;
    - `marker dragend calls onMovePoint with index and new coordinates`.
  - `frontend/src/features/route-planner/map/groupBounds.test.ts`: `returns the bounds of the segments of a group`.
  - `frontend/src/features/route-planner/map/RouteMap.test.tsx` (react-leaflet in jsdom, tile non caricate):
    - `renders a focusable region named "Mappa del percorso" with a crosshair`;
    - `Enter adds a point at the map center`;
    - `renders one polyline per segment with the style of its level`;
    - `shows the OpenTopoMap attribution` (FR-008, FR-020);
    - `highlights the segments of the focused group` ("Mostra sulla mappa", FR-018).
- [X] T116 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/map/mapEventHandlers.ts`, `map/groupBounds.ts` e `map/RouteMap.tsx`: sfondo OpenTopoMap con attribuzione, gestori di clic e di trascinamento da `mapEventHandlers`, `Invio` → punto al centro, tratti con `levelStyles`, gruppo in evidenza centrato con `groupBounds`. Import CSS di Leaflet. Un ciclo per test di T115. Il clic e il trascinamento con un mouse vero si verificano in T121–T122. Suite verde.
  - Esito:
    - Test aggiunti:
      - `clicking the map adds a point` (collega `mapClickHandler`);
      - `renders a draggable marker for each point`;
      - `centers the map on the focused group`, verificato tramite il centro su cui `Invio` aggiunge il punto.
    - Il test del trascinamento in jsdom è stato tentato e tolto: Leaflet non emette `dragend` con eventi del mouse simulati, e la chiusura del test fallisce. Il collegamento a `markerDragEndHandler` è nel codice e si verifica con il mouse vero in T122.
    - Il renderer SVG si crea in modo esplicito (`new SVG()`): jsdom non supera il rilevamento SVG di Leaflet, e la factory `svg()` restituirebbe `null`.
    - `className` e `interactive` dei tratti vanno passati come prop di `Polyline`: react-leaflet usa `pathOptions` solo per lo stile.
    - Il gruppo in evidenza ha un alone giallo sotto i tratti, che non cambia colore e tratteggio del livello.
    - I marcatori stanno fuori dall'ordine di tabulazione (`keyboard: false`): da tastiera i punti si gestiscono nell'elenco dei punti.
    - URL delle tile e attribuzione della mappa sono in `map/mapTiles.ts`, condiviso con `AssessmentNotes`.
- [X] T117 [US1] [Red] Creare `frontend/src/features/route-planner/RoutePlanner.test.tsx` con API iniettate finte, un test alla volta:
  - `selects the proposed date and shows bulletin info`;
  - `assesses the route after two points and shows status, summary and flagged segments`;
  - `re-assesses when the date changes`;
  - `shows the route-too-long message`;
  - `"Mostra sulla mappa" focuses the group on the map`.
- [X] T118 [US1] [Green + Refactor] Implementare `frontend/src/features/route-planner/RoutePlanner.tsx`: compone i componenti e carica `RouteMap` con `React.lazy` in uno spazio di dimensione fissa (CLS). Suite verde.
  - Esito:
    - `re-assesses when the date changes` e `shows the route-too-long message` sono passati subito: sono caratterizzazioni, perché il cambio di data e il rifiuto passano già dall'hook `useRouteAssessment` e da `AssessmentStatus`.
    - Test aggiunti per collegare i comandi dei punti, uno per ciclo:
      - `Enter on the map adds a point to the route`;
      - `"Annulla ultimo punto"`, `"Cancella percorso"`, `"Rimuovi"`;
      - `adds the point at the current map center after the map moves`;
      - `"Sposta al centro della mappa" moves the point under the crosshair`;
      - `draws the route points and the assessed segments on the map`;
      - `shows legend, slopes-above limit and attributions in the evaluation`.
    - `RouteMap` riceve `onCenterChange` e comunica il centro a ogni `moveend`. "Aggiungi punto al centro" e "Sposta al centro" usano quel centro, cioè il mirino.
    - Nei test la mappa si sposta con `fireEvent.keyDown` e `keyCode`: Leaflet legge solo `keyCode`, che user-event lascia a 0.
    - Il trascinamento di un marcatore (`onMovePoint`) non è ancora collegato nel pianificatore: in jsdom non si può simulare, e il suo Red è l'end-to-end `dragging a marker moves the point and re-assesses the route` di T122.
    - Refactor: sezione "Valutazione del percorso" estratta in `RouteEvaluation`; centro iniziale condiviso in `map/initialMapView.ts`, fuori dal modulo caricato in modo pigro; helper di test `renderPlanner`, `addPointsAtCenter`, `panMapNorth`.
- [X] T119 [US1] [Red] Scrivere, uno alla volta:
  - in `frontend/src/app/App.test.tsx`: `renders the route planner with service status and disclaimer`. Vedere fallire;
  - le fixture `frontend/e2e/fixtures/`: risposte JSON di `outing-dates` e `route-assessments` scritte a mano, e tile della mappa sostituite da un'immagine vuota. Sono dati di test;
  - `frontend/e2e/layout.spec.ts` (API e tile intercettate con `page.route`):
    - `at 1024 px the panels are beside the map`: senza CSS fallisce, ed è il Red che giustifica il layout;
    - `at 375 px the panels are below the map` e `has no horizontal scroll at 360 px`: se passano subito, si registrano come caratterizzazioni.
- [X] T120 [US1] [Green + Refactor] Aggiornare `frontend/src/app/App.tsx` e `frontend/src/main.tsx` (passano `fetchOutingDates` e `assessRoute`), e scrivere il CSS minimo che mette i pannelli accanto alla mappa da 768 px in su (contratto UI, "Requisiti trasversali"). Suite verde, compresi gli end-to-end di T119.
  - Esito:
    - `at 1024 px the panels are beside the map` è fallito senza CSS (mappa alta zero, quindi non visibile), ed è passato con la griglia di `RoutePlanner.css`.
    - `at 375 px the panels are below the map` e `has no horizontal scroll at 360 px` sono passati subito: sono caratterizzazioni.
    - Layout:
      - da 768 px in su, mappa a sinistra e, a destra, data e bollettino sopra i pannelli (punti, valutazione);
      - sotto i 768 px, una colonna nell'ordine del DOM: data e bollettino, mappa, pannelli. L'ordine di tabulazione resta data → mappa → punti → valutazione.
    - La mappa ha un'altezza riservata prima del caricamento di Leaflet (CLS). `RouteMap.css` ha il mirino al centro, il focus visibile e lo stile dei punti.
    - I tre test di `App.test.tsx` della feature 001 ricevono ora anche le API del pianificatore.
    - L'intercettazione delle API e delle tile per gli end-to-end è in `e2e/fixtures/plannerApis.ts`, condivisa con T121–T123.
    - Il test `draws the route points and the assessed segments on the map` è fallito una volta su più esecuzioni, per il debounce e il caricamento pigro sotto carico: ora attende i tratti con `waitFor`.

### End-to-end (Playwright, API e tile intercettate con `page.route`)

- [X] T121 [US1] [Red] Creare `frontend/e2e/route-planner.spec.ts`, con le fixture di T119, e `draws a route with the mouse and sees flagged segments, summary and bulletin info`. Vedere fallire, o registrarlo come caratterizzazione se passa subito.
  - Esito: caratterizzazione. Il primo tentativo è fallito per un errore del test (contava anche le voci annidate dei problemi), corretto contando solo le voci dirette di "Tratti segnalati".
- [X] T122 [US1] [Red/caratterizzazione] Aggiungere, uno alla volta:
  - `dragging a marker moves the point and re-assesses the route`;
  - `completes the flow with the keyboard only`;
  - `shows the route-too-long message`;
  - `has no WCAG 2.1 A or AA axe violations on the planner` (tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, qualunque gravità; SC-008).
  
  Correggere il codice di produzione se uno fallisce.
  - Esito:
    - `dragging a marker moves the point and re-assesses the route` è fallito, perché il pianificatore non collegava ancora `onMovePoint`. Collegato a `movePoint`, passa: il trascinamento è verificato con un mouse vero.
    - Gli altri tre sono caratterizzazioni. Il codice di errore `route-too-long` della fixture è quello del dominio (`PlannedRoute`).
    - Refactor: helper `openPlanner`, `drawRoute`, `routePoints`, `dragBy`, `tabTo`.
- [X] T123 [US1] Aggiornare `frontend/e2e/home.spec.ts` alla nuova pagina principale: i test della feature 001 (stato del servizio, disclaimer) restano verdi intercettando anche le API del pianificatore. Anche qui il controllo axe passa al criterio di T122 (tutte le violazioni WCAG 2.1 A e AA); se emergono violazioni nuove, si correggono.
  - Esito:
    - Tutti i test della home intercettano le API del pianificatore con `interceptPlannerApis`; quello del servizio non disponibile sovrascrive solo `/api/health`.
    - Con le tile vere di OpenTopoMap, axe ha segnalato a intermittenza `link-in-text-block` (serious): Leaflet mostra i link dell'attribuzione senza sottolineatura e con contrasto 2,5:1 rispetto al testo (WCAG 1.4.1).
    - Il test deterministico `underlines the links in the map attribution` è fallito. Con la sottolineatura in `RouteMap.css` passa.

**Checkpoint**: `npm test` verde; quickstart, scenari 3–7, superati con lo stack reale. US1 è utilizzabile da sola (MVP). Voce della fase in `PROJECT_DOCUMENTATION.md`.

- Esito del checkpoint (22 dicembre 2026, dopo le 17:00):
  - Suite verdi: backend 233, Vitest 133, Playwright 13; lint, tsc e build puliti. La build mette la mappa in un chunk separato (caricamento pigro).
  - Con lo stack reale:
    - scenario 2: la data proposta è domani, con il bollettino appena acquisito;
    - scenario 3: l'API restituisce tratti di al massimo 50 m, in ordine, con micro-regione, terreno e grado;
    - scenari 5 e 6: percorso disegnato con mouse e tastiera vicino al Passo Fedaia, con 33 tratti critici e 12 da valutare, spiegazioni complete e linee colorate per livello;
    - un percorso in Slovenia mostra il messaggio "fuori dalla zona coperta".
  - Difetti trovati con i dati reali e corretti con un test di regressione:
    - dislivello, quota massima, quota e pendenza arrivano con i decimali: ora si mostrano interi (`formatting/wholeNumber.ts`; test `rounds ascent and max elevation to whole meters` e `rounds elevation and slope of the terrain`);
    - l'alone di "Mostra sulla mappa", aggiunto dopo i tratti, li copriva: ora va sotto con `bringToBack` (test `draws the highlight below the segments when the group is focused later`).
  - Non verificati a mano:
    - scenario 4, coperto dai test dell'API;
    - scenario 7, che richiede di riavviare l'API con la fonte irraggiungibile ed è coperto dai test di Infrastructure;
    - le parti di attrezzatura degli scenari 3 e 5, che appartengono a US2.

---

## Phase 4: User Story 2 - Sapere quale attrezzatura portare (Priority: P2)

**Goal**: kit obbligatorio sempre presente e suggerimenti motivati dai problemi incrociati (FR-023…FR-026, SC-007).

**Independent Test**: quickstart, scenario 5 (sezione "Attrezzatura"). Un percorso che incrocia "neve ventata" mostra il kit obbligatorio e zaino airbag e casco "per: neve ventata"; un percorso senza problemi mostra solo il kit e l'avviso.

- [X] T124 [P] [US2] [Red] Creare `backend/tests/Valanghe.Domain.Tests/Routes/EquipmentListTests.cs`, un test alla volta (tabella di research R10):
  - `For_AlwaysIncludesTransceiverShovelAndProbe` (`data-model.md` → `EquipmentList.Mandatory`);
  - `For_SuggestsAirbagAndHelmet_ForDryProblems`;
  - `For_SuggestsHeadlamp_ForWetSnow`;
  - `For_GivesAdvice_ForGlidingSnow` (`data-model.md` → `EquipmentList.Advice`);
  - `For_ListsEachSuggestionOnceWithAllMotivatingProblems` (`data-model.md` → `EquipmentList.Suggestions`);
  - `For_HasOnlyMandatoryKit_WithoutProblems`;
  - `For_FlagsIgnoredUnavailableSegments` (`data-model.md` → `EquipmentList.IgnoresUnavailableSegments`).
  - Esito:
    - `EquipmentList.For` riceve i tratti valutati: la regola su quali tratti contano sta nel Domain;
    - `For_SuggestsAirbagAndHelmet_ForDryProblems` è una `Theory` sui tre problemi asciutti;
    - `For_HasOnlyMandatoryKit_WithoutProblems` è passato subito, perché descrive un comportamento già garantito: un tratto "nessuna corrispondenza" non ha mai problemi incrociati (`RegionForecast.Assess`), quindi non serve un filtro per livello.
- [X] T125 [US2] [Green + Refactor] Implementare `backend/src/Valanghe.Domain/Routes/EquipmentItem.cs` e `EquipmentList.cs` (`data-model.md` → `EquipmentList.Mandatory`, `EquipmentList.Suggestions`, `EquipmentList.Advice`, `EquipmentList.IgnoresUnavailableSegments`; tabella come dato del Domain, non come `if` sparsi). Un ciclo per test. Suite verde.
  - Esito: tabelle `SuggestedItemsByProblem` e `AdviceByProblem` come dati del Domain; `EquipmentSuggestion` ed `EquipmentAdvice` sono record a parte. Il testo del consiglio sulle valanghe di slittamento è in italiano nel Domain, come vuole il contratto (`advice.text`).
- [X] T126 [US2] [Red] Aggiungere in `RouteAssessmentServiceTests.cs`: `AssessAsync_BuildsEquipmentFromProblemsOfFlaggedSegments` (i problemi dei tratti "nessuna corrispondenza" non contano), poi `AssessAsync_FlagsEquipmentWhenSomeSegmentsAreUnavailable`. Un test alla volta.
  - Esito: il secondo test è passato subito, perché il flag è già calcolato dal Domain: conferma il collegamento.
- [X] T127 [US2] [Green + Refactor] Aggiungere `RouteAssessment.Equipment` (`data-model.md` → `RouteAssessment.Equipment`) e calcolarla in `RouteAssessmentService`. Suite verde.
- [X] T128 [US2] [Red] Aggiungere in `RouteAssessmentsEndpointTests.cs`: `PostRouteAssessment_IncludesEquipment` (forma del contratto `Equipment`). Vedere fallire.
- [X] T129 [US2] [Green + Refactor] Implementare `backend/src/Valanghe.Api/Dtos/EquipmentDto.cs` e il mapping. Suite verde.
  - Esito: `EquipmentSuggestionDto` ed `EquipmentAdviceDto` hanno ciascuno il proprio `From`, come gli altri DTO.
- [X] T130 [P] [US2] [Red] Creare `frontend/src/features/route-planner/components/EquipmentPanel.test.tsx`, un test alla volta (contratto UI, "Attrezzatura"): `lists the mandatory kit`, `lists suggestions with their motivating problems`, `lists advice`, `shows the no-problems message`, `shows the ignored-segments note`.
  - Esito: aggiunti `titles each list with a visible heading` (i nomi "Obbligatoria", "Consigliata", "Consigli" erano solo per i lettori di schermo) e `omits the advice list when there is no advice` (compariva un titolo "Consigli" vuoto).
- [X] T131 [US2] [Green + Refactor] Aggiornare `frontend/src/features/route-planner/api/types.ts` con `Equipment`, aggiungere `formatEquipmentItem` ai formattatori (con il suo test Red prima) e implementare `EquipmentPanel.tsx`. Suite verde.
  - Esito: `formatting/equipmentItem.ts`; nel pannello un componente `TitledList` (titolo h3 e lista collegata) che non mostra nulla se la lista è vuota.
- [X] T132 [US2] [Red] Aggiungere in `RoutePlanner.test.tsx`: `shows the equipment after the assessment`. Vedere fallire.
- [X] T133 [US2] [Green + Refactor] Inserire `EquipmentPanel` in `RoutePlanner.tsx`. Suite verde.
  - Esito: regione `EquipmentSection` con titolo h2 "Attrezzatura", sotto la valutazione, solo a valutazione pronta. Aggiunto `equipment` alle fixture di `AssessmentStatus.test.tsx` e `useRouteAssessment.test.tsx`.
- [X] T134 [US2] [Red/caratterizzazione] Aggiungere in `frontend/e2e/route-planner.spec.ts`: `shows mandatory kit and motivated suggestions`, con le fixture aggiornate. Correggere se fallisce.
  - Esito: fallito finché `e2e/fixtures/route-assessment.json` non ha avuto `equipment`; poi verde.

**Checkpoint**: `npm test` verde; US1 e US2 funzionano insieme; il documento OpenAPI descrive `equipment` come nel contratto. Voce della fase in `PROJECT_DOCUMENTATION.md`.

- Esito del checkpoint:
  - `npm test` verde: backend 246, Vitest 142, Playwright 14; `npm run lint` senza avvisi.
  - Con lo stack reale, `POST /api/route-assessments` dal Passo Fedaia restituisce il kit obbligatorio, zaino airbag e casco "per: neve ventata" e `ignoresUnavailableSegments: true`, perché il percorso entra in Veneto, fuori dalla zona coperta.
  - Difetto trovato e corretto, presente anche nella fase 3: nel documento OpenAPI **tutti** gli enum risultavano `integer`, mentre l'API li serializza come stringhe camelCase. Il generatore legge le opzioni JSON HTTP e non quelle dei controller. Ora le due opzioni condividono lo stesso convertitore, e `EnumAsStringSchemaTransformer` aggiunge `type: string` (test `OpenApiDocument_DescribesEnumsAsCamelCaseStrings`).

---

## Phase 5: Polish & Cross-Cutting Concerns

- [X] T135 [P] Aggiornare `README.md`: nuove sezioni di configurazione (`Sources__*`, `Terrain__*`, `Ingestion__*`), accesso a Internet richiesto all'avvio, fonti dei dati e attribuzioni, `dotnet tool restore`.
- [X] T136 Passata di Clean Code su backend e frontend: nomi, funzioni piccole, costanti con nome (30°, 5°, 50 m, 30 km, 10 m, 1800/2200 m, 15 min, 500 ms), nessun export o codice morto. Suite verde prima e dopo.
  - Esito:
    - Backend: `PlannedRoute.OutingDate` è esposta (prima il parametro era scartato); `RegionForecast` è diviso in funzioni più piccole; `ElevationGrid.PointCount` sostituisce una costante duplicata.
    - Frontend: `TitledList` è estratto da `EquipmentPanel`; tolti `formatDistanceKm` e gli export usati solo nel proprio file.
    - Tolta da `appsettings.json` l'impostazione inutilizzata `Sources:Euregio:SourceUrl` (T006, T080).
- [X] T137 `npm run lint` e `npm --prefix frontend run build` senza avvisi né errori.
- [X] T138 Eseguire [quickstart.md](./quickstart.md), scenari 1–8, con lo stack reale, e annotare qui l'esito di ciascuno. Per lo scenario 8, Lighthouse Mobile: se non si può eseguire, annotarlo e misurare con le API Performance del browser come nella feature 001.
  - Esito (2026-12-23, tra le 9:50 e le 10:10):
    - *Scenario 1: superato.* `npm test` con codice 0: backend 247, Vitest 150, Playwright 15.
    - *Scenario 2: superato, con una riserva.* Gradi e problemi di IT-32-BZ-03 coincidono con il CAAML originale. Nel log non ho trovato un messaggio di acquisizione riuscita: risultano solo gli errori.
    - *Scenario 3: superato.* 75 tratti di al massimo 49,92 m; i 19 critici sono tutti coerenti con quota, esposizione e pendenza del problema.
    - *Scenario 4: superato.* I quattro errori danno 400 con il codice atteso; Milano dà 200 con tutti i tratti `regionNotCovered`.
    - *Scenario 5: superato dopo le correzioni sotto.*
    - *Scenario 6: superato dopo la correzione del focus.* Non provato con un lettore di schermo.
    - *Scenario 7: superato.* Con la fonte irraggiungibile la valutazione usa il bollettino salvato, il log riporta gli errori e i due bollettini restano nel database. La parte "dopo le 17:00" non è stata eseguita, per l'orario: la scadenza è coperta dai test `BulletinTests`, `OutingDatesServiceTests` e `RouteAssessmentServiceTests`.
    - *Scenario 8: **LCP non soddisfatto con la 4G lenta**.* Lighthouse non è stato eseguito (non è installato). Misura sostitutiva con le API Performance: 412×823, CPU rallentata 4×, build di produzione, mediana di 5 caricamenti.

      | Rete | LCP | CLS | TBT | INP (due tocchi) |
      |---|---|---|---|---|
      | 1,6 Mbps, 150 ms | **3160 ms** | 0 | 57 ms | 48 ms |
      | 9 Mbps, 170 ms | 1532 ms | 0 | 72 ms | 48 ms |

      L'elemento LCP è un tile della mappa. I 6 tile iniziali pesano circa 310 KB e partono dopo il codice: a 1,6 Mbps il solo trasferimento supera 1,5 s. SC-009 resta quindi aperto per le reti lente.
  - Difetti trovati e corretti, ciascuno con il suo test:
    - "Mostra sulla mappa" arrivava allo zoom 18, senza tile: ora il massimo è 17.
    - I motivi dei dati mancanti non erano mostrati: aggiunto `UnavailableSegments`.
    - Senza dati, la pagina diceva "Nessun tratto…", "Il percorso non incrocia problemi…" e "dislivello +0 m": testi corretti (contratto UI aggiornato).
    - Rimuovendo l'ultimo punto da tastiera il focus si perdeva.
    - All'arrivo delle date la mappa si spostava (CLS 0,292 a 9 Mbps): lo spazio ora è riservato.
- [X] T139 Verificare SC-002 con un percorso reale di circa 30 km (tempo della prima valutazione e di quella successiva, con tile in cache) e annotare i tempi.
  - Esito: SC-002 soddisfatto. Tempi dell'API, a cui il frontend aggiunge 500 ms di attesa:

    | Percorso | Prima valutazione | Successive |
    |---|---|---|
    | 28,5 km, 571 tratti | 3903 ms | 39–210 ms (una volta 355 ms) |
    | 29,6 km, 595 tratti | 1921 ms | come sopra |
    | 25,8 km, 518 tratti | 1716 ms | come sopra |
- [X] T140 Aggiornare [PROJECT_DOCUMENTATION.md](../../PROJECT_DOCUMENTATION.md): voce di implementazione, sezione "Stato del progetto" (stack, struttura, avvio con le nuove dipendenze di rete).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: nessuna dipendenza.
- **Foundational (Phase 2)**: dipende da Setup; blocca US1 e US2 lato backend.
- **US1 (Phase 3)**:
  - Domain Routes (T061–T068) dipende solo da Phase 2, parte Domain (T009–T030);
  - Application (T069–T074) dipende da Domain Routes e dalle porte di Phase 2;
  - terreno (T075–T078) dipende da Setup e da `ITerrainModel` (T070);
  - Api (T079–T086) dipende da Application e Infrastructure;
  - frontend (T087–T120) dipende solo da Setup e dal contratto: i test usano API finte, quindi può procedere in parallelo al backend. Anche gli end-to-end di layout di T119 usano API intercettate;
  - end-to-end (T121–T123) dipende dal frontend.
- **US2 (Phase 4)**: dipende da US1 (la lista si calcola sui tratti valutati). T124–T125 (Domain) possono partire subito dopo Phase 2.
- **Polish (Phase 5)**: dipende da US1 e US2.

### Within Each User Story

- Ogni coppia Red → Green + Refactor è sequenziale; non si apre un nuovo Red con la suite rossa.
- Backend dal centro verso l'esterno: Domain → Application → Infrastructure → Api.
- Frontend dal basso: client API e formattatori → reducer e hook → componenti → mappa → `RoutePlanner` → `App` → end-to-end.

### Parallel Opportunities

- **Setup:** T004–T007 sono file diversi.
- **Domain:** T009, T011, T013, T015, T017, T019, T021, T027 aprono file di test diversi; i loro Green sono indipendenti.
- **Backend e frontend:** dopo il Setup, il frontend di US1 (T087–T120) procede in parallelo a Phase 2 e al backend di US1.
- **Frontend:** T087, T089, T091, T093, T095 e i test dei componenti T099–T113 aprono file diversi.
- **US2:** T124 (Domain) e T130 (frontend) possono partire in parallelo.

---

## Parallel Example: User Story 1 (frontend)

```text
Task: "T087 [Red] fetchOutingDates.test.ts: date e data proposta"
Task: "T091 [Red] formatting.test.ts: formatDangerLevel"
Task: "T095 [Red] routeDraftReducer.test.ts: addPoint"
Task: "T099 [Red] OutingDatePicker.test.tsx: radiogroup"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1 (Setup) e Phase 2 (Foundational): bollettini e micro-regioni acquisiti.
2. Phase 3 (US1): valutazione del percorso via API e nell'interfaccia.
3. **Fermarsi e validare** con [quickstart.md](./quickstart.md), scenari 3–7.

### Incremental Delivery

1. Setup + Foundational: dati del bollettino disponibili e verificabili nel database.
2. US1: valutazione del percorso (MVP).
3. US2: attrezzatura.
4. Polish: README, Clean Code, quickstart completo, registro.

---

## Notes

- Ogni task di codice segue red → green → refactor; Probity lo verifica sulla trascrizione, quindi i test vanno **eseguiti davvero** e il loro esito letto.
- Un test che passa subito non è un Red: registrarlo come test di caratterizzazione e passare al comportamento successivo, senza scrivere codice di produzione.
- Nessun test usa la rete: fonti finte, fixture scritte a mano, immagini generate nel test, `page.route` negli end-to-end.
- Segnare `[X]` ogni task completato in questo file durante `/speckit-implement`, con un'annotazione *(Esito: …)* quando qualcosa devia dal piano.
- Nessun commit senza richiesta esplicita dell'utente.

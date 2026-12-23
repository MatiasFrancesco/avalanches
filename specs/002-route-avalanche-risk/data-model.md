# Data Model: Rischio valanghe lungo un percorso pianificato (002-route-avalanche-risk)

**Data:** 2026-12-22 · **Spec:** [spec.md](./spec.md) · **Ricerca:** [research.md](./research.md)

Questo documento è la fonte canonica dei vincoli sui campi. I task citano i campi come `data-model.md` → `Entità.campo`. I nomi dei tipi sono in inglese (identificatori del codice); le descrizioni sono in italiano.

Il Domain ha tre bounded context, ciascuno con una cartella e un namespace in ogni progetto, più un piccolo nucleo condiviso:

- **Bulletins**: il bollettino e le regole che confrontano il terreno con la previsione;
- **Regions**: l'identità delle micro-regioni;
- **Routes**: percorso, tratti, valutazione del percorso e attrezzatura;
- **Geography** (nucleo condiviso, non un bounded context): punto geografico e campione del terreno, usati da Bulletins e Routes. Evita che Bulletins dipenda da Routes.

Dipendenze ammesse nel Domain: Routes → Bulletins, Regions, Geography; Bulletins → Regions, Geography.

Una regola sta nel tipo a cui appartiene (Principio VII). Un valore non valido non si può costruire: i costruttori e i metodi factory lanciano `ArgumentException` (o restituiscono un errore di dominio, dove indicato).

---

## Regions

### MicroRegionId (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Value` | string | obbligatorio; formato EAWS `^[A-Z]{2}(-[0-9A-Z]{2,3})+$` (es. `AT-07-14-01`, `IT-32-BZ-01`, `IT-32-TN-13`); uguaglianza per valore |

## Bulletins

### DangerLevel (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Value` | int | 1–5 (scala EAWS); fuori intervallo → non costruibile |
| `Label` | string (derivato) | 1 "debole", 2 "moderato", 3 "marcato", 4 "forte", 5 "molto forte" |

- Confrontabile (`>`, `Max`). `IsHigh` vale per 4 e 5 (FR-012).

### AspectSet (value object)

Usa `Aspect` del nucleo Geography.

| Campo | Tipo | Vincoli |
|---|---|---|
| `Aspects` | insieme di `Aspect` | almeno 1 elemento; `AspectSet.All` contiene tutte e 8 (usato quando la fonte non indica esposizioni) |

- `Contains(Aspect)`.

### ElevationBound (value object)

| Variante | Vincoli |
|---|---|
| `Meters(int)` | 0–9000 |
| `Treeline` | limite del bosco, stimato nella fascia 1800–2200 m (R4) |

### ElevationBand (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Lower` | `ElevationBound?` | assente = nessun limite inferiore |
| `Upper` | `ElevationBound?` | assente = nessun limite superiore |

- Se entrambi sono in metri: `Lower` < `Upper`. `ElevationBand.All` = nessun limite.
- `Contains(elevation)`: entrambi i limiti sono **inclusi** (`Lower` ≤ quota ≤ `Upper`). A 2200 m valgono sia "sopra i 2200 m" sia "sotto i 2200 m": si applica la situazione più severa, come per il limite del bosco.
- Regola prudente del limite del bosco (R4): `Lower = Treeline` vale 1800 m, `Upper = Treeline` vale 2200 m.
- `UsesTreeline` (derivato): per la spiegazione "limite stimato".

### DayPeriod (enum)

`AllDay, Earlier, Later` (tutto il giorno, mattina, pomeriggio).

### AvalancheProblemType (enum)

`NewSnow, WindSlab, PersistentWeakLayers, WetSnow, GlidingSnow`. Etichette: neve fresca, neve ventata, strati deboli persistenti, neve bagnata, valanghe di slittamento.

### DangerRating (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Level` | `DangerLevel` | obbligatorio |
| `Elevation` | `ElevationBand` | obbligatorio (`All` se la fonte non lo indica) |
| `Period` | `DayPeriod` | obbligatorio |

### AvalancheProblem (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Type` | `AvalancheProblemType` | obbligatorio |
| `Aspects` | `AspectSet` | obbligatorio (`All` se assente) |
| `Elevation` | `ElevationBand` | obbligatorio (`All` se assente) |
| `Period` | `DayPeriod` | obbligatorio |

- `Affects(TerrainSample)`: la quota è nella fascia e l'esposizione è nell'insieme. Un terreno pianeggiante (senza esposizione) non è mai interessato.

### RegionForecast (entità, parte di `Bulletin`)

| Campo | Tipo | Vincoli |
|---|---|---|
| `RegionId` | `MicroRegionId` | obbligatorio; unico nel bollettino |
| `RegionName` | string | obbligatorio, 1–100 caratteri (nome italiano dato dalla fonte) |
| `DangerRatings` | lista di `DangerRating` | 0 o più; vuota = grado non assegnato dalla fonte (`no_rating`, `no_snow`) |
| `Problems` | lista di `AvalancheProblem` | 0 o più |

- `IsRatedAt(elevation)`: almeno un grado ha una fascia che contiene la quota. Falso senza gradi, oppure se nessuna fascia copre la quota; in entrambi i casi il tratto è "dati non disponibili" con motivo `NoRating`.
- `DangerLevelAt(elevation)`: il massimo tra i gradi le cui fasce contengono la quota, di qualunque parte della giornata (FR-011, FR-014). Si chiama solo se `IsRatedAt(elevation)`.
- `Assess(TerrainSample)` → `TerrainAssessment`: la regola di classificazione FR-012 (research R9). Si chiama solo se `IsRatedAt(terrain.Elevation)`; altrimenti lancia `InvalidOperationException`.

### AttentionLevel (enum)

`Critical, ToEvaluate, NoMatch, DataUnavailable` (critico, da valutare, nessuna corrispondenza, dati non disponibili). L'ordine di severità è quello elencato.

### TerrainAssessment (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Level` | `AttentionLevel` | mai `DataUnavailable` (deciso prima, nell'Application) |
| `DangerLevel` | `DangerLevel` | grado alla quota del tratto |
| `DangerLevelPeriod` | `DayPeriod` | parte della giornata in cui vale `DangerLevel`; `AllDay` se il grado è lo stesso tutto il giorno (FR-014) |
| `MatchedProblems` | lista di `AvalancheProblem` | vuota se `Level` = `NoMatch` o se la segnalazione dipende solo dal grado |
| `DangerVariesDuringDay` | bool | vero se mattina e pomeriggio differiscono (FR-014) |
| `UsesTreelineEstimate` | bool | vero se una fascia usata è `Treeline` (R4) |
| `IsDiffuseHighDanger` | bool | vero quando la segnalazione dipende solo dal grado 4–5 (FR-013) |

### BulletinSource (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Name` | string | obbligatorio (es. "Euregio Tirolo – Alto Adige – Trentino") |
| `Url` | URI assoluto | link all'originale (avalanche.report) |
| `License` | string | obbligatorio (es. "CC BY 4.0") |

- `AttributionFor(MicroRegionId)`: servizio valanghe titolare della micro-region, dal prefisso (AT-07 → Tirolo, IT-32-BZ → Bolzano, IT-32-TN → Trento, AT-02 → Carinzia).

### Bulletin (aggregate root)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Id` | Guid | assegnato alla creazione |
| `Source` | `BulletinSource` | obbligatorio |
| `ValidityDate` | DateOnly | giorno a cui si riferisce il bollettino |
| `ValidFrom` | DateTimeOffset (UTC) | obbligatorio; < `ValidUntil` |
| `ValidUntil` | DateTimeOffset (UTC) | obbligatorio |
| `PublishedAt` | DateTimeOffset (UTC) | obbligatorio; ≤ `ValidUntil` |
| `IsUnscheduled` | bool | aggiornamento straordinario |
| `Forecasts` | lista di `RegionForecast` | almeno 1; `RegionId` unici |

- `IsExpiredAt(instant)`: instant ≥ `ValidUntil`. Un bollettino scaduto non è mai attuale (Principio V). Un bollettino non ancora iniziato (pubblicato prima di `ValidFrom`) **non** è scaduto: è la previsione valida per la sua data.
- Per valutare un'uscita si usa il bollettino con `ValidityDate` uguale alla data dell'uscita, se non è scaduto all'istante della richiesta.
- `ForecastFor(MicroRegionId)` → `RegionForecast?`.
- `Supersedes(Bulletin other)`: stessa fonte e data, `PublishedAt` più recente (FR-001, R2).
- Identità di business: (`Source.Name`, `ValidityDate`).

## Geography (nucleo condiviso)

### Aspect (enum)

`N, NE, E, SE, S, SW, W, NW`. Etichette italiane: N, NE, E, SE, S, SO, O, NO. Sta in Geography perché è una proprietà del terreno (`TerrainSample.Aspect`) e il nucleo non può dipendere da Bulletins; Bulletins la usa per `AspectSet`.

### GeoPoint (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Latitude` | double | −90…90 |
| `Longitude` | double | −180…180 |

- `DistanceTo(GeoPoint)` in metri (emisenoverso, raggio medio 6 371 000 m, coerente con il valore atteso del test T011).
- `Offset(northMeters, eastMeters)` → `GeoPoint` (approssimazione locale, per la griglia di R7).

### ElevationGrid (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Elevations` | 9 valori double (m), riga per riga da nord-ovest | esattamente 9, tutti finiti |
| `Spacing` | double (m) | > 0; 10 m nell'uso normale (R7) |

- `SamplePointsAround(GeoPoint center, spacing)` (statico): i 9 punti della griglia, nello stesso ordine di `Elevations`.

### TerrainSample (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Elevation` | double (m) | −500…9000 |
| `SlopeDegrees` | double | 0–90 |
| `Aspect` | `Aspect?` | assente se `SlopeDegrees` < 5 (pianeggiante) |

- `FromElevationGrid(ElevationGrid)`: metodo di Horn (R7); la quota è quella del punto centrale.
- `IsSteep` = `SlopeDegrees` ≥ 30 (soglia unica, Clarifications).

## Routes

### PlannedRoute (aggregate root)

| Campo | Tipo | Vincoli |
|---|---|---|
| `OutingDate` | DateOnly | obbligatorio; la regola "oggi o domani" sta in `OutingDatePolicy` |
| `Points` | lista ordinata di `GeoPoint` | almeno 2 (errore `route-too-short`); lunghezza totale ≤ 30 000 m (errore `route-too-long`) (FR-009) |

- `Length` (m), `Segments()` → lista di `RouteSegment`, ciascuno ≤ 50 m (FR-010, R8).

### RouteValidationException (eccezione di dominio)

| Campo | Tipo | Vincoli |
|---|---|---|
| `ErrorCode` | string | uno tra `route-too-short`, `route-too-long`, `outing-date-not-allowed` (contratto OpenAPI, `ValidationProblem.errorCode`) |

- `invalid-coordinates` non nasce nel Domain: l'Api valida le coordinate del DTO prima di costruire i `GeoPoint`.

### OutingDatePolicy (value object / servizio di dominio puro)

- `AllowedDates(today)` = { oggi, domani } (FR-005). Una data diversa produce l'errore `outing-date-not-allowed`.
- `ProposedDate(today, tomorrowBulletinPublished)` = domani se pubblicato, altrimenti oggi (FR-005, Clarifications).

### RouteSegment (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Index` | int | ≥ 0, progressivo nell'ordine di percorrenza |
| `Start`, `End` | `GeoPoint` | obbligatori |
| `Midpoint` | `GeoPoint` (derivato) | punto in cui si campiona il terreno |
| `DistanceFromStart` | double (m) | ≥ 0, distanza dalla partenza all'inizio del tratto |
| `Length` | double (m) | > 0 e ≤ 50 |

### UnavailabilityReason (enum)

`NoValidBulletin, RegionNotCovered, NoRating, TerrainMissing`. `NoRating` vale anche quando nessun grado copre la quota del tratto (`RegionForecast.IsRatedAt`).

### SegmentAssessment (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Segment` | `RouteSegment` | obbligatorio |
| `RegionId` | `MicroRegionId?` | assente se il punto è fuori dalle micro-regioni coperte |
| `RegionName` | string? | presente se c'è una previsione |
| `Terrain` | `TerrainSample?` | assente se mancano le quote |
| `Assessment` | `TerrainAssessment?` | presente se e solo se `Unavailability` è assente |
| `Unavailability` | `UnavailabilityReason?` | presente se e solo se `Assessment` è assente |

- `Level` (derivato): `Assessment.Level` oppure `DataUnavailable`.

### RouteSummary (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `LengthMeters` | double | ≥ 0 |
| `AscentMeters` | double | ≥ 0; somma dei dislivelli positivi tra tratti consecutivi con quota nota |
| `MaxElevationMeters` | double? | assente se nessun tratto ha quota |
| `HighestDangerLevel` | `DangerLevel?` | assente se nessun tratto ha un grado |
| `CountsByLevel` | mappa `AttentionLevel` → int | tutte e 4 le chiavi presenti |

### EquipmentItem (enum)

`AvalancheTransceiver, Shovel, Probe, AirbagPack, Helmet, Headlamp` (ARTVA, pala, sonda, zaino airbag, casco, lampada frontale).

### EquipmentList (value object)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Mandatory` | lista di `EquipmentItem` | sempre esattamente ARTVA, pala, sonda (FR-023) |
| `Suggestions` | lista di (`EquipmentItem`, insieme di `AvalancheProblemType`) | ogni elemento compare una volta; insieme dei problemi non vuoto (FR-025) |
| `Advice` | lista di (testo, `AvalancheProblemType`) | consigli non legati a un oggetto (es. valanghe di slittamento, R10) |
| `IgnoresUnavailableSegments` | bool | vero se il percorso ha tratti "dati non disponibili" (US2, scenario 4) |

- `For(problemTypes, hasUnavailableSegments)`: applica la tabella R10 ai problemi dei tratti "critico" e "da valutare". Senza problemi: solo il kit obbligatorio e l'avviso di FR-026.

### RouteAssessment (risultato del caso d'uso)

| Campo | Tipo | Vincoli |
|---|---|---|
| `OutingDate` | DateOnly | data valutata |
| `Bulletin` | metadati di `Bulletin`? | fonte, pubblicazione, validità; assente se non c'è un bollettino valido |
| `Segments` | lista di `SegmentAssessment` | un elemento per tratto, in ordine |
| `Summary` | `RouteSummary` | obbligatorio |
| `Equipment` | `EquipmentList` | obbligatorio |
| `Attributions` | lista di stringhe | servizi valanghe delle micro-regioni attraversate, terreno e mappa |

## Persistenza (EF Core, PostgreSQL)

| Tabella | Colonne | Vincoli |
|---|---|---|
| `bulletins` | `id` uuid PK; `source_name` text; `validity_date` date; `valid_from`, `valid_until`, `published_at` timestamptz; `is_unscheduled` bool; `forecasts` jsonb (complex type `ToJson()`) | unico (`source_name`, `validity_date`); `valid_from` < `valid_until` |
| `micro_regions` | `id` text PK (`MicroRegionId`); `data_version` text (tag di eaws-regions); `geojson` text; `acquired_at` timestamptz | `geojson` non vuoto |

- `bulletins.forecasts` conserva `RegionForecast` con i suoi value object; la conversione è responsabilità della configurazione EF in Infrastructure.
- Le geometrie restano testo GeoJSON: il database non le interroga (research R5).

## Transizioni di stato

- **Bulletin** per (fonte, data): assente → pubblicato → aggiornato (0..n volte, `PublishedAt` crescente). Un aggiornamento sostituisce la riga solo se `Supersedes` è vero. Dopo `ValidUntil` il bollettino resta salvato ma non è più valido.
- **PlannedRoute** non ha stato persistente: ogni modifica nel frontend produce una nuova richiesta di valutazione (FR-015).

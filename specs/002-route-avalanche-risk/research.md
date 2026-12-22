# Research: Rischio valanghe lungo un percorso pianificato (002-route-avalanche-risk)

**Data:** 2026-12-22 · **Spec:** [spec.md](./spec.md) · **Piano:** [plan.md](./plan.md)

Fonti esterne verificate il 2026-12-22 leggendo le pagine ufficiali e i dati reali, nel browser. Le versioni dei pacchetti si fissano con `dotnet add package` / `npm install` nei task, partendo dalle versioni indicate qui.

---

## R1. Fonte dei bollettini: Euregio (avalanche.report)

- **Decisione:** bollettini CAAML v6 in JSON, in italiano, dal servizio statico di avalanche.report:
  - bollettino per giorno di validità: `https://static.avalanche.report/bulletins/{data}/{data}_EUREGIO_it_CAAMLv6.json` (es. `2026-12-22/2026-12-22_EUREGIO_it_CAAMLv6.json`);
  - un percorso con una data senza bollettino risponde 404, che si interpreta come "non ancora pubblicato".
- **Cosa contiene (verificato sui dati reali):**
  - `bulletins[]`, ciascuno con `publicationTime`, `validTime` (`startTime`/`endTime`, dalle 17:00 locali del giorno prima alle 17:00 del giorno di validità), `unscheduled` (aggiornamento straordinario), `regions[]` (`regionID`, `name`);
  - `dangerRatings[]`: `mainValue` (`low` … `very_high`), `elevation` facoltativa (`lowerBound`/`upperBound`), `validTimePeriod` (`all_day`, `earlier`, `later`);
  - `avalancheProblems[]`: `problemType` (`new_snow`, `wind_slab`, `persistent_weak_layers`, `wet_snow`, `gliding_snow`), `elevation` facoltativa, `aspects[]` (N … NW), `validTimePeriod`;
  - i limiti di quota sono stringhe: un numero di metri (`"1800"`) **oppure** `"treeline"` (R4);
  - il file copre le micro-regioni AT-07 (Tirolo), IT-32-BZ, IT-32-TN e parte di AT-02 (Carinzia).
- **Licenza e obblighi:** CC BY 4.0; il titolare è il servizio valanghe della regione. Obblighi rilevanti per l'app:
  - attribuzione per regione (es. "Servizio valanghe della Provincia autonoma di Trento") con link all'originale e alla licenza;
  - le aggiunte e le valutazioni proprie vanno distinte chiaramente dal bollettino e non devono sembrare ufficiali né approvate dai servizi;
  - richieste identificate da uno **User-Agent univoco**;
  - i bollettini possono essere aggiornati in qualunque momento: va riletta la versione corrente.
- **Motivazione:** è la fonte pilota scelta dall'utente; formato standard EAWS, dati aperti, archivio per data. La versione italiana fornisce già i nomi delle micro-regioni in italiano.
- **Alternative scartate:** il file `latest` (contiene un solo giorno e cambia alle 17:00, quindi non basta per scegliere tra oggi e domani); il formato XML (stesso contenuto, parsing più verboso).

## R2. Acquisizione e aggiornamenti

- **Decisione:** un `BackgroundService` in `Infrastructure/Ingestion` ogni **15 minuti** chiede i bollettini di oggi e di domani (data locale `Europe/Rome`, dal `TimeProvider`). Un bollettino nuovo o con `publicationTime` più recente sostituisce il precedente. I confini delle micro-regioni (R5) si acquisiscono all'avvio se mancano.
  - Un errore di rete, un 5xx o un JSON non valido non toccano il bollettino già salvato (FR-004): si registra l'errore e si riprova al giro successivo.
  - Client HTTP con `IHttpClientFactory`, User-Agent `Valanghe-demo/1.0`, timeout di 10 s.
- **Motivazione:** 15 minuti di intervallo garantiscono SC-006 (bollettino disponibile entro 30 minuti) con circa 200 richieste leggere al giorno, compatibili con la fair use policy.
- **Alternative scartate:** acquisizione su richiesta dell'utente (latenza e carico sulla fonte proporzionali agli utenti); un job esterno (fuori dal monolite).

## R3. Traduzione CAAML → Domain (anti-corruption layer)

- **Decisione:** `Infrastructure/Sources/Euregio` deserializza il JSON in DTO interni e li traduce nei tipi del Domain. Il CAAML non entra mai nel Domain. Regole di traduzione:
  - `mainValue`: `low`=1, `moderate`=2, `considerable`=3, `high`=4, `very_high`=5. `no_rating` e `no_snow` → nessun grado per quella micro-region (i tratti risultano "dati non disponibili").
  - `elevation` assente → tutte le quote; `aspects` assente o vuoto → tutte le esposizioni (spec, Edge Cases).
  - `validTimePeriod`: `all_day`, `earlier` (mattina), `later` (pomeriggio).
  - Tipi di problema diversi dai cinque principali (`cornices`, `no_distinct_avalanche_problem`, `favourable_situation`) non diventano problemi valanghivi del Domain e non generano segnalazioni.
  - Un bollettino con valori non riconosciuti in campi obbligatori viene **scartato tutto**, non in parte (FR-004).
- **Motivazione:** il Principio VII richiede un anti-corruption layer; scartare in blocco evita di mostrare un bollettino incompleto come se fosse integro.

## R4. Limite del bosco ("treeline")

- **Decisione dell'utente (2026-12-22):** fascia prudente **1800–2200 m**.
  - Un limite inferiore `treeline` ("sopra il limite del bosco") vale come 1800 m.
  - Un limite superiore `treeline` ("sotto il limite del bosco") vale come 2200 m.
  - Tra 1800 e 2200 m entrambe le condizioni possono valere; si applica la più severa. La spiegazione dice "limite del bosco, stimato tra 1800 e 2200 m".
- **Motivazione:** i dati delle micro-regioni non forniscono la quota del limite del bosco; una fascia evita di trascurare tratti a cavallo del limite.
- **Alternative scartate:** valore unico 2000 m (sottostima il pericolo vicino al limite); "dati non disponibili" (lascerebbe molti buchi).

## R5. Confini delle micro-regioni

- **Decisione:** GeoJSON del repository EAWS `gitlab.com/eaws/eaws-regions` (licenza **CC0 1.0**, indicato anche da avalanche.report), cartella `public/micro-regions/`, file `AT-02_micro-regions.geojson.json`, `AT-07_…`, `IT-32-BZ_…`, `IT-32-TN_…`, letti da un **tag fissato** del repository (non da `master`).
  - Si tengono solo i poligoni in vigore: `start_date` assente o non futura, ed `end_date` assente o futura. Il repository contiene anche i confini storici. (Nomi delle proprietà verificati sul tag v9.6.0 durante l'implementazione: `start_date` ed `end_date`, non `valid_from` e `valid_until`.)
  - I poligoni si salvano nel database come GeoJSON; all'avvio si caricano in un indice spaziale in memoria (`STRtree` di **NetTopologySuite** 2.6.x, lettura con `NetTopologySuite.IO.GeoJSON4STJ` 4.0.0).
  - La ricerca "in quale micro-region cade il punto" è una porta dell'Application (`IMicroRegionLocator`); il Domain non vede geometrie.
- **Motivazione:** circa 90 poligoni stanno comodamente in memoria. PostGIS non serve: il database conserva i poligoni ma non li interroga (stack della constitution: "PostGIS solo se servono geometrie lato server").
- **Alternative scartate:** PostGIS con query `ST_Contains` (estensione e immagine Docker in più per 90 poligoni); file GeoJSON versionati nel repository (andrebbero scaricati e scritti da shell, vietato dal Principio IV, e invecchierebbero).

## R6. Modello del terreno

- **Decisione:** tile di elevazione **Mapterhorn**: `https://tiles.mapterhorn.com/{z}/{x}/{y}.webp`, codifica **Terrarium** (`quota = R·256 + G + B/256 − 32768`), 512 px, WebP senza perdita. Si usa lo **zoom 14**, circa 3,3 m per pixel a 46,5° di latitudine (disponibile fino allo zoom 15 nell'area).
  - Fonti sottostanti nell'area pilota: Austria 1–10 m (CC BY 4.0, geoland.at), Alto Adige 2,5 m (CC0), Trentino 5 m (CC BY 2.5), Italia 10 m (TINITALY). Attribuzione: "© Mapterhorn" con link alla pagina delle fonti.
  - Decodifica WebP con **SkiaSharp** 3.x (MIT; asset nativi per Windows e Linux).
  - Quota in un punto per interpolazione bilineare. Cache in memoria (`IMemoryCache` con limite di dimensione) delle tile già decodificate.
  - Porta dell'Application: `ITerrainModel` (quote di un insieme di punti); un punto senza dato produce "dati non disponibili".
- **Motivazione:** è l'unica fonte aperta, senza chiave, con risoluzione di pochi metri su tutta l'area pilota e un formato semplice da decodificare.
- **Rischi noti:** Mapterhorn non pubblica una policy di utilizzo del tile server; la cache e il volume basso (un percorso usa decine di tile) lo mitigano. L'URL è in configurazione, così si può passare a un altro server Terrarium.
- **Alternative scartate:**
  - Terrain Tiles su AWS (PNG Terrarium, zoom ≤ 15): in Italia la fonte è EU-DEM a ~25 m, troppo grossolana per la pendenza;
  - Copernicus GLO-30 (30 m): stesso problema;
  - modelli del terreno ufficiali scaricati in locale: gigabyte di dati da scaricare fuori dall'app;
  - ImageSharp per decodificare il WebP: dalla versione 4 richiede una chiave di licenza in fase di build.

## R7. Pendenza ed esposizione

- **Decisione:** metodo di **Horn** su una griglia 3×3 di quote con passo di **10 m**, centrata nel punto medio del tratto. Il calcolo è matematica pura e sta nel Domain (`TerrainSample`):
  - pendenza = `atan(√(dz/dx² + dz/dy²))`, in gradi;
  - esposizione = direzione di massima discesa, ricondotta a uno degli 8 settori di 45° (N = 337,5°–22,5°, …);
  - sotto i **5°** di pendenza il terreno è "pianeggiante": nessuna esposizione, quindi nessuna corrispondenza legata all'esposizione (spec, Edge Cases).
- **Motivazione:** il passo di 10 m filtra il micro-rilievo dei modelli a 1–3 m e corrisponde alla scala dei pendii rilevanti per le valanghe. L'Infrastructure fornisce solo quote; le regole stanno nel Domain e si testano senza rete.
- **Alternative scartate:** pendenza dai pixel adiacenti (rumorosa); differenza di quota lungo il percorso (misura la ripidità della traccia, non del pendio).

## R8. Suddivisione del percorso

- **Decisione:** il Domain (`PlannedRoute`) valida da 2 punti in su e lunghezza fino a 30 km (distanza ortodromica, formula dell'emisenoverso, raggio terrestre medio). Ogni lato viene diviso in tratti uguali di **al massimo 50 m**. Per 30 km: circa 600 tratti × 9 quote ≈ 5400 letture, tutte da tile in cache.
- **Motivazione:** soddisfa FR-009, FR-010 e SC-002 (entro 5 s) senza dipendenze esterne. Le tile si scaricano in parallelo.

## R9. Classificazione dei tratti

- **Decisione:** la regola sta nel Domain, nella previsione della micro-region (`RegionForecast.Assess(TerrainSample)`). Restituisce livello di attenzione e motivi (FR-012, FR-013):
  1. grado alla quota del tratto: il massimo tra i gradi le cui fasce di quota contengono il tratto, considerando mattina e pomeriggio (FR-014) e la fascia 1800–2200 m per `treeline` (R4);
  2. problemi corrispondenti: quelli la cui fascia di quota contiene il tratto e le cui esposizioni contengono l'esposizione del tratto;
  3. livello:
     - "critico" se ci sono problemi corrispondenti e pendenza ≥ 30°;
     - "da valutare" se ci sono problemi corrispondenti e pendenza < 30°, oppure nessun problema, pendenza ≥ 30° e grado ≥ 4;
     - altrimenti "nessuna corrispondenza".
  
  "Dati non disponibili" è deciso prima, nell'Application: manca il bollettino valido, la micro-region o il terreno.
- **Motivazione:** il modello anemico è vietato. La regola appartiene alla previsione, che conosce gradi e problemi; si testa caso per caso con Domain.Tests.

## R10. Tabella dell'attrezzatura

- **Decisione (proposta, modificabile dall'utente):** valore del Domain (`EquipmentList`):

  | Problema valanghivo | Suggerimenti |
  |---|---|
  | sempre (obbligatorio) | ARTVA, pala, sonda |
  | neve fresca, neve ventata, strati deboli persistenti | zaino airbag; casco |
  | neve bagnata | lampada frontale, per partire presto e rientrare prima del riscaldamento |
  | valanghe di slittamento | nessuna attrezzatura specifica: la difesa è evitare i pendii sotto le fessure di slittamento (mostrato come consiglio) |

  Un suggerimento motivato da più problemi compare una volta con tutti i problemi (FR-025).
- **Motivazione:** l'airbag e il casco riducono le conseguenze di un travolgimento in valanghe di neve asciutta; nelle valanghe bagnate e di slittamento conta soprattutto il momento e il luogo. La tabella resta piccola, spiegabile e verificabile.

## R11. API

- **Decisione:** due endpoint REST su controller, contratto in [contracts/openapi.yaml](./contracts/openapi.yaml):
  - `GET /api/outing-dates`: oggi e domani con disponibilità, metadati del bollettino e data proposta (FR-005);
  - `POST /api/route-assessments`: data e punti → tratti valutati, riepilogo, attrezzatura e fonti (FR-010…FR-026). Calcolo senza stato, niente salvataggio (spec, Assumptions).
  
  Gli errori di validazione (meno di 2 punti, più di 30 km, data diversa da oggi o domani, coordinate non valide) rispondono **400** in ProblemDetails, con un codice di errore stabile (`errorCode`).
- **Motivazione:** POST perché il corpo (fino a qualche centinaio di punti) non sta comodo in una query string e il calcolo non è un recupero di risorsa.

## R12. Persistenza

- **Decisione:** primo uso di **EF Core** (`Npgsql.EntityFrameworkCore.PostgreSQL` 10.0.x), con `ValangheDbContext` in `Infrastructure/Persistence`:
  - tabella `bulletins`: una riga per giorno di validità e fonte, con le previsioni per micro-region come **complex type in JSON** (`ToJson()`, consigliato da Npgsql 10);
  - tabella `micro_regions`: identificativo, versione dei dati EAWS, GeoJSON.
  
  Migrazioni con `dotnet ef migrations add` (eccezione del Principio IV), strumento `dotnet-ef` come tool locale (`.config/dotnet-tools.json`, scritto con `Write`). Applicazione delle migrazioni all'avvio in Development e nei test (Testcontainers).
- **Motivazione:** il bollettino è un aggregato letto sempre intero; il JSON evita una decina di tabelle figlie senza perdere la tipizzazione.

## R13. Mappa nel frontend

- **Decisione:** **Leaflet 1.9.x** + **react-leaflet 5** (supporta React 19). Sfondo **OpenTopoMap** (curve di livello e rilievo), tile `https://{a|b|c}.tile.opentopomap.org/{z}/{x}/{y}.png`. Licenza CC BY-SA; l'uso nelle app web è consentito se il server non viene sovraccaricato. Attribuzione visibile: "Kartendaten: © OpenStreetMap-Mitwirkende, SRTM | Kartendarstellung: © OpenTopoMap (CC-BY-SA)", resa in italiano come "Dati: © contributori OpenStreetMap, SRTM | Stile: © OpenTopoMap (CC-BY-SA)". Disegno del percorso implementato in casa, senza plugin.
  - Puntatore e tocco: un clic aggiunge un punto; i marcatori si trascinano per spostarli.
  - Tastiera (FR-006, SC-008): la mappa riceve il focus; le frecce la spostano e `+`/`-` cambiano lo zoom (nativi di Leaflet); un mirino al centro indica dove `Invio` aggiunge un punto. L'elenco dei punti ha i pulsanti "Sposta al centro della mappa" e "Rimuovi", oltre ad "Annulla ultimo punto" e "Cancella percorso".
  - Tratti colorati per livello e distinti anche da spessore e tratteggio, con legenda (FR-017). Elenco testuale dei tratti segnalati, collegato alla mappa (FR-018).
  - Il codice della mappa si carica in modo differito (`React.lazy`), per non pesare sull'LCP (SC-009).
- **Motivazione:** Leaflet pesa circa 40 KB compressi, contro i circa 250 KB di MapLibre, e ha già il supporto alla tastiera. Leaflet 2 è ancora in beta e react-leaflet non lo supporta.
- **Alternative scartate:** MapLibre GL (WebGL, più pesante); OpenLayers (pesante); `leaflet-draw` (non mantenuto e senza supporto alla tastiera).

## R14. Strategia di test

- **Domain.Tests** (nuovo progetto, R1 della feature 001): livello di pericolo, esposizioni, fasce di quota con `treeline`, `TerrainSample` (Horn), suddivisione del percorso, classificazione caso per caso, tabella dell'attrezzatura. Test puri e veloci.
- **Application.Tests** (nuovo): casi d'uso con porte finte (bollettino assente o scaduto, micro-region mancante, terreno mancante, data proposta).
- **Infrastructure.Tests:**
  - traduzione CAAML con piccoli JSON di prova scritti a mano;
  - client della fonte e delle tile con `HttpMessageHandler` finto;
  - decodifica Terrarium con un'immagine generata nel test (SkiaSharp);
  - EF Core e migrazioni su PostgreSQL con Testcontainers;
  - acquisizione con `FakeTimeProvider`.
- **Api.Tests:** contratti HTTP dei due endpoint, con porte sostituite.
- **ArchitectureTests:** si aggiungono le regole di Domain e Application rinviate dalla feature 001 (il Domain non dipende da Application, Infrastructure, Api, EF Core, Npgsql o NetTopologySuite; l'Application non dipende da Infrastructure né dall'Api).
- **Frontend:**
  - Vitest: stato del disegno come reducer puro, client API, componenti di elenco, legenda, riepilogo e attrezzatura;
  - Playwright: API simulata con `page.route` e tile della mappa intercettate; flusso completo con mouse e con sola tastiera; 360 px; axe.
- **Nessun test dipende dalla rete** (constitution, "Dipendenze esterne").

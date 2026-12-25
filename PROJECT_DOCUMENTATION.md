# Valanghe — Documentazione di progetto

Applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.

Questo file raccoglie lo stato del progetto e il registro di **tutte** le modifiche: feature, bug fix e fix puntuali. Le regole per tenerlo aggiornato sono in [CLAUDE.md](CLAUDE.md).

## Stato del progetto

| Voce | Valore |
|---|---|
| Fase | Feature 001 (scheletro) su `main` (PR #1): backend con `GET /api/health`, pagina iniziale con lo stato del servizio, test di architettura e `npm test` unico. Resta Lighthouse in modalità Mobile (SC-008). Feature 002 (rischio valanghe lungo un percorso) su `main` (PR #2): tutte le 5 fasi completate (acquisizione di bollettini Euregio e micro-regioni EAWS, persistenza, regole di architettura di Domain e Application; US1: valutazione del percorso via API e pianificatore come pagina principale; US2: attrezzatura da portare; rifinitura e quickstart). Resta aperto SC-009 con la 4G lenta: LCP 2,6 s contro 2,5 s. Feature 003 (nuova struttura della pagina, tappe per nome e coordinate, percorsi salvati sul dispositivo) completata sul branch `003-path-builder-layout`, non ancora su `main` |
| Avvio | `npm run dev`: PostgreSQL in Docker (porta 5433), API su 5080, frontend su 5173. Preparazione e comandi nel [README](README.md) |
| Dipendenze di rete | Serve Internet. API: bollettini da `static.avalanche.report`, micro-regioni EAWS da GitHub, terreno da `tiles.mapterhorn.com`, luoghi da `api.geoapify.com` (facoltativo: serve la chiave `Sources:Geoapify:ApiKey` nei user secrets del progetto Api o nella variabile `Sources__Geoapify__ApiKey`). Browser: mappa da `tile.opentopomap.org`. Se la fonte dei bollettini non risponde si usa l'ultimo bollettino salvato |
| Comandi | `npm test` (tutti i test), `npm run lint` (build backend con warning come errori + ESLint), `npm --prefix frontend run build` (tipi + build di produzione) |
| Struttura | `backend/`: `Valanghe.slnx`, `src/` (Api, Application, Domain, Infrastructure), `tests/` (Domain.Tests, Application.Tests, Infrastructure.Tests, Api.Tests, ArchitectureTests). `frontend/`: `src/app/`, `src/features/system-status/`, `src/features/route-planner/`, `src/shared/ui/`, `e2e/` (con `fixtures/`) |
| Stack | Backend .NET 10 (REST, monolite DDD a layer) · PostgreSQL (EF Core) · Frontend React + Vite + TypeScript · HeroUI v3 + Tailwind CSS 4 per l'interfaccia · Leaflet per la mappa |
| Test | xUnit + Testcontainers + test di architettura (backend); Vitest + Testing Library + Playwright (frontend) |
| Metodologia | Spec-Driven Development con GitHub Spec Kit v1.5.1 + TDD (red → green → refactor) imposto da Probity |
| Estensioni Spec Kit | `git` (branching per feature), `bug` (triage dei bug) |
| Script Spec Kit | `sh` (Git Bash) |
| Enforcement TDD | Probity `@nizos/probity` 1.10.1 (hook `PreToolUse`), config in `probity.config.ts` |
| Requisiti | Node ≥ 22; CLI `claude` autenticata per il validatore TDD |

### Dove si trova cosa

- `specs/<NNN-nome>/`: spec, piano e task di ogni feature
- `.specify/bugs/<slug>/`: analisi, fix e verifica di ogni bug
- `.specify/memory/constitution.md`: principi del progetto
- `.claude/skills/speckit-*`: comandi Spec Kit per Claude Code
- `probity.config.ts`: regole Probity (TDD e divieto di scrivere file da shell)
- `.claude/settings.json`: hook di Claude Code che attivano Probity
- `.claude/hooks/probity-powershell.mjs`: ponte che sottopone a Probity anche i comandi PowerShell

## Da fare

- [ ] **Velocizzare la comparsa della mappa con la 4G lenta** (SC-009 della feature 002).
  - Oggi: LCP 2,6 s a 1,6 Mbps, contro la soglia di 2,5 s; a 9 Mbps è 1,6 s. Era 3,2 s prima di HeroUI e 4,1 s prima di precaricare il tile centrale (T082 della feature 003). Metodo in `specs/002-route-avalanche-risk/tasks.md`, T138, scenario 8.
  - Causa: il tile centrale ora arriva presto; il resto dell'attesa è il codice di pagina e mappa (circa 210 KB compressi).
  - Idee da valutare: ridurre il JavaScript iniziale, per esempio caricando in differita l'elenco dei luoghi (`ComboBox`, circa 45 KB).
  - Fatto quando: LCP ≤ 2,5 s nella stessa misura o in Lighthouse Mobile, senza peggiorare CLS e INP.
- [ ] **Dire subito quando un percorso non è valutabile** (bug: percorso 2, `/speckit-bug-assess`).
  - Oggi: con un percorso tutto fuori dalla zona coperta (es. Val Veny: `45.78815, 6.90456` → `45.79868, 6.88414`) l'app scrive "Valutazione pronta: 0 tratti critici, 0 da valutare" e, sotto "Attrezzatura", "Nei tratti con dati il percorso non incrocia problemi valanghivi", anche se nessun tratto ha dati. Può sembrare che il percorso sia sicuro; il motivo vero compare solo più in basso.
  - Atteso: se nessun tratto ha dati, il messaggio in alto dice che il percorso non è valutabile e perché (es. "Percorso non valutabile: è fuori dalla zona coperta (Tirolo, Alto Adige, Trentino)."), senza "0 tratti critici" e senza la frase sull'attrezzatura. Il kit obbligatorio resta.
  - Fatto quando: un test di regressione copre il caso e i percorsi con almeno un tratto valutato non cambiano.

## Registro modifiche

Le voci più recenti vanno in cima. Formato:

```
### AAAA-MM-GG — <titolo breve>
- **Tipo:** Feature | Bug fix | Fix puntuale | Setup
- **Riferimenti:** specs/<NNN-nome>/ oppure .specify/bugs/<slug>/ · branch `<nome>` (se presenti)
- **Cosa:** cosa è cambiato
- **Perché:** motivazione
- **File principali:** elenco dei file o delle cartelle toccate
```

### 2026-12-25 — Feature 003: mappa più veloce e rifinitura finale
- **Tipo:** Feature
- **Riferimenti:** `specs/003-path-builder-layout/` (T082, T101–T105) · branch `003-path-builder-layout`
- **Cosa:** il tile centrale della mappa si precarica insieme al codice. Con la 4G lenta la mappa compare in 2,6 s invece di 4,1; a 9 Mbps in 1,6 s invece di 2,0. README aggiornato con le nuove funzioni e la chiave Geoapify facoltativa. Tolta una duplicazione nel calcolo delle tappe posizionate.
- **Perché:** rispettare SC-007 (≤ 3,7 s) e chiudere la feature. I sei tile iniziali si dividevano la banda, quindi anche il primo arrivava tardi.
- **Test instabile corretto:** "every dialog is accessible…" falliva a volte perché attendeva `animation.finished`, che va in errore se l'animazione è annullata. Era un difetto del test, non dell'app.
- **Verifica:** quickstart superato; 281 test del backend, 278 del frontend e 36 nel browser; lint e build puliti.
- **File principali:** `frontend/vite.config.ts`, `frontend/src/features/route-planner/map/`, `frontend/src/features/route-planner/waypoints/waypoints.ts`, `frontend/e2e/`, `README.md`.

### 2026-12-25 — Da fare: messaggio per i percorsi non valutabili
- **Tipo:** Fix puntuale
- **Cosa:** nuova voce in "Da fare": dire subito quando nessun tratto del percorso ha dati. Il codice non cambia.
- **Perché:** provando l'app in Val Veny, "0 tratti critici" sembrava una buona notizia, mentre la zona non è coperta.
- **File principali:** `PROJECT_DOCUMENTATION.md`.

### 2026-12-25 — Feature 003, User Story 3: percorsi salvati sul dispositivo
- **Tipo:** Feature
- **Riferimenti:** `specs/003-path-builder-layout/` (T083–T100) · branch `003-path-builder-layout`
- **Cosa:**
  - in fondo al pannello, sempre visibili da 768 px, "Percorsi salvati" e "Salva". Un percorso con almeno due tappe si salva con un nome e resta solo in quel browser;
  - dall'elenco si riapre un percorso, che viene inquadrato e valutato con la data scelta in quel momento, oppure si elimina;
  - conferma prima di sostituire un altro percorso, perdere modifiche non salvate o eliminare. Salvare di nuovo il percorso aperto lo aggiorna senza domande;
  - messaggi per memoria piena o non accessibile; una voce rovinata è segnalata e le altre restano utilizzabili.
- **Perché:** ritrovare i propri percorsi senza ricostruirli e senza creare un account (FR-017–FR-021).
- **File principali:** `frontend/src/features/route-planner/` (`saved-routes/`, `waypoints/waypoints.ts`, `PathPanel.tsx`, `RoutePlanner.tsx`), `frontend/src/app/`, `frontend/src/main.tsx`, `frontend/e2e/saved-routes.spec.ts`, `frontend/e2e/layout.spec.ts`.

### 2026-12-25 — Feature 003, User Story 2: tappe per nome e per coordinate
- **Tipo:** Feature
- **Riferimenti:** `specs/003-path-builder-layout/` (T065, T073–T081; T082 aperto) · branch `003-path-builder-layout`
- **Cosa:**
  - ogni tappa si può scrivere: si sceglie un luogo dall'elenco, con mouse o tastiera, oppure si confermano le coordinate con `Invio`. La mappa si sposta sulla tappa e la valutazione parte da sola;
  - messaggi accanto al campo per testo troppo corto, coordinate fuori intervallo, nessun risultato, luogo non scelto e ricerca non disponibile: in questi casi il percorso non cambia;
  - attribuzione di Geoapify e OpenStreetMap sempre visibile sotto le tappe;
  - prova di qualità della ricerca: 19 località su 21, la soglia esatta.
- **Perché:** costruire un percorso senza cercare i punti sulla mappa (FR-009, FR-010, FR-014–FR-016). Resta aperto il tempo di comparsa della mappa con la 4G lenta: 4,0 s contro il limite di 3,7 s.
- **File principali:** `frontend/src/features/route-planner/` (`waypoints/WaypointField.tsx`, `waypoints/WaypointList.tsx`, `waypoints/waypointFieldError.ts`, `waypoints/PlaceSearchAttribution.tsx`, `map/RouteMap.tsx`, `RoutePlanner.tsx`), `frontend/src/app/`, `frontend/e2e/places.spec.ts`.

### 2026-12-25 — Feature 003, User Story 2 (parziale): ricerca dei luoghi, senza interfaccia
- **Tipo:** Feature
- **Riferimenti:** `specs/003-path-builder-layout/` (T048–T064, T066–T072) · branch `003-path-builder-layout`
- **Cosa:**
  - nuovo endpoint `GET /api/places?text=…`, che cerca luoghi e indirizzi con Geoapify; senza chiave o con il servizio non raggiungibile risponde "non disponibile";
  - nel frontend, lettura delle coordinate scritte a mano e ricerca mentre si digita. Non sono ancora collegate ai campi delle tappe;
  - lette le condizioni di Geoapify: nome e posizione di un luogo si possono salvare, mantenendo visibile l'attribuzione.
- **Perché:** la ricerca passa dal backend, così la chiave e l'IP di chi usa l'app non arrivano dove non devono. L'interfaccia aspetta la prova di qualità sulle 21 località (T065), che richiede la chiave.
- **File principali:** `backend/src/` (`Valanghe.Domain/Routes/`, `Valanghe.Application/Routes/`, `Valanghe.Infrastructure/Sources/Geoapify/`, `Valanghe.Api/Controllers/PlacesController.cs`), `frontend/src/features/route-planner/` (`api/findPlaces.ts`, `waypoints/parseWaypointText.ts`, `waypoints/usePlaceSearch.ts`).

### 2026-12-25 — Feature 003, User Story 1: nuova struttura della pagina
- **Tipo:** Feature
- **Riferimenti:** `specs/003-path-builder-layout/` (T001–T047) · branch `003-path-builder-layout`
- **Cosa:**
  - mappa a sinistra e pannello "Costruisci il tuo percorso" a destra, con tappe numerate, legenda, data, bollettino, valutazione e attrezzatura; da 768 px scorre solo il pannello;
  - i punti del percorso sono diventati tappe, anche vuote, con lo stesso numero sulla mappa;
  - controlli di HeroUI v3 con Tailwind 4; colori corretti per il contrasto e bordo visibile sui campi;
  - codice della mappa precaricato, connessione anticipata alle tile, stili dei soli componenti usati.
- **Perché:** è la struttura chiesta nella specifica, e la base per la ricerca dei luoghi e il salvataggio.
- **Deroga:** LCP con la 4G lenta passa da 3,2 a 3,7 s per il peso di HeroUI. L'utente l'ha accettata e SC-007 è aggiornato.
- **File principali:** `frontend/src/features/route-planner/` (`PathPanel.tsx`, `RoutePlanner.tsx`, `waypoints/`, `map/RouteMap.tsx`), `frontend/src/app/`, `frontend/vite.config.ts`, `frontend/e2e/`.

### 2026-12-25 — Feature 003: correzioni dopo l'analisi di coerenza
- **Tipo:** Feature (spec)
- **Riferimenti:** `specs/003-path-builder-layout/` · branch `003-path-builder-layout`
- **Cosa:** corretti gli 8 punti trovati da `/speckit-analyze`. I principali: "Cancella percorso" scollega il percorso aperto, e i livelli dei titoli hanno un test prima del codice.
- **Perché:** senza la prima correzione, salvare un percorso nuovo poteva sostituirne uno già salvato senza chiedere conferma.
- **File principali:** `tasks.md`, `data-model.md`, `plan.md`, `contracts/ui-path-builder.md`.

### 2026-12-25 — Feature 003: lista dei task
- **Tipo:** Feature (task)
- **Riferimenti:** `specs/003-path-builder-layout/tasks.md` · branch `003-path-builder-layout`
- **Cosa:** 105 task in 6 fasi, con il test prima del codice; una storia per volta. Due punti di arresto: la qualità della ricerca di Geoapify (T065) e le prestazioni sulla 4G lenta (T047).
- **Decisione dell'utente:** si resta su Geoapify anche dopo il confronto con Google Places.
- **Perché:** le condizioni europee di Google Places non permettono di mostrare i nomi dei luoghi insieme a una mappa e limitano a 30 giorni la conservazione delle coordinate, in contrasto con le tappe accanto alla mappa e con i percorsi salvati.
- **File principali:** `specs/003-path-builder-layout/tasks.md`, `specs/003-path-builder-layout/research.md` (R4).

### 2026-12-25 — Feature 003: piano tecnico
- **Tipo:** Feature (piano)
- **Riferimenti:** `specs/003-path-builder-layout/` · branch `003-path-builder-layout`
- **Cosa:** piano, ricerca, modello dati, contratti (`GET /api/places` e pagina) e guida di verifica. Spec aggiornata con le due decisioni dell'utente.
- **Decisioni dell'utente:** HeroUI v3 come libreria di componenti; Geoapify per cercare i luoghi, con una chiave gratuita creata dall'utente.
- **Perché:**
  - la ricerca passa dal backend, così la chiave e l'indirizzo IP dell'utente non arrivano dove non devono;
  - scartati Photon pubblico (ammette solo ricerche occasionali e ha smesso di rispondere durante le prove) e Open-Meteo (trova i paesi ma quasi mai rifugi e passi);
  - il blu e il rosso predefiniti di HeroUI non hanno contrasto sufficiente con il testo dei pulsanti: si scuriscono.
- **Resta aperto:** la chiave Geoapify, che serve prima di verificare la qualità della ricerca (SC-003); l'effetto di HeroUI su LCP con la 4G lenta, da misurare; le condizioni di Geoapify sulla conservazione dei nomi dei luoghi.
- **File principali:** `specs/003-path-builder-layout/` (`plan.md`, `research.md`, `data-model.md`, `quickstart.md`, `contracts/`, `spec.md`).

### 2026-12-25 — Feature 003: specifica della nuova struttura della pagina
- **Tipo:** Feature (specifica)
- **Riferimenti:** `specs/003-path-builder-layout/` · branch `003-path-builder-layout`
- **Cosa:** spec ricavata dal wireframe dell'utente, in tre storie:
  - mappa grande a sinistra e un solo pannello a destra, "Costruisci il tuo percorso", con tappe, legenda e "Salva" (P1);
  - tappe indicate con un indirizzo o con le coordinate, oltre che sulla mappa (P2);
  - percorsi salvati sul dispositivo, da riaprire o eliminare (P3).
- **Decisioni dell'utente:** si salva sul dispositivo, senza account; data, bollettino, valutazione e attrezzatura vanno nel pannello, che scorre mentre mappa e "Salva" restano fermi.
- **Perché:** la pagina attuale funziona ma non ha una gerarchia visiva, e chi conosce il luogo di partenza deve trovarlo a occhio sulla mappa.
- **Resta aperto:** la libreria di componenti, che l'utente fornirà prima del piano.
- **File principali:** `specs/003-path-builder-layout/spec.md`, `specs/003-path-builder-layout/checklists/requirements.md`.

### 2026-12-23 — Sezione "Da fare" nella documentazione
- **Tipo:** Fix puntuale (documentazione)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T138, scenario 8) · branch `002-route-avalanche-risk`
- **Cosa:** nuova sezione "Da fare" in questo file, con la prima voce: la comparsa della mappa con la 4G lenta (SC-009).
- **Perché:** il lavoro è rimandato e non deve andare perso.
- **File principali:** `PROJECT_DOCUMENTATION.md`.

### 2026-12-23 — Feature 002, fase 5: rifinitura e validazione
- **Tipo:** Feature (implementazione, fase 5 di 5)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T135–T140, con gli esiti di ogni scenario) · branch `002-route-avalanche-risk`
- **Cosa:**
  - **Dati mancanti:** la pagina mostra il motivo dei tratti senza dati (`UnavailableSegments`). Se nessun tratto ha dati, non afferma più che il percorso è senza segnalazioni né mostra un dislivello di 0 m.
  - **Mappa:** lo zoom massimo è 17, l'ultimo livello con tile OpenTopoMap.
  - **Tastiera:** rimosso l'ultimo punto, il focus passa ad "Aggiungi punto al centro".
  - **Stabilità della pagina:** su mobile lo spazio di date e bollettino è riservato, quindi la mappa non si sposta quando arrivano.
  - **Clean Code:** funzioni più piccole in `RegionForecast`, `PlannedRoute.OutingDate` esposta, `TitledList` condivisa, tolti codice, export e impostazioni inutilizzati.
  - **README:** configurazione, rete richiesta, fonti dei dati e attribuzioni.
- **Perché:** la prova con i dati reali ha mostrato difetti che i test non coprivano. I testi senza dati erano i più gravi: potevano far credere sicuro un percorso non valutato.
- **Verifica:**
  - backend 247, Vitest 150, Playwright 15; lint e build senza avvisi;
  - quickstart 1–7 superati (non eseguita la parte dello scenario 7 dopo le 17:00, coperta dai test);
  - SC-002 soddisfatto: al massimo 3,9 s per la prima valutazione di circa 30 km.
- **Resta aperto:** SC-009 con la 4G lenta. LCP 3,2 s contro la soglia di 2,5 s, per il peso dei tile della mappa; a 9 Mbps è 1,5 s. CLS e INP sono nelle soglie. Lighthouse non è stato eseguito.
- **File principali:** `frontend/src/features/route-planner/`, `frontend/e2e/layout.spec.ts`, `backend/src/Valanghe.Domain/`, `backend/src/Valanghe.Application/Routes/RouteAssessmentService.cs`, `backend/src/Valanghe.Api/appsettings.json`, `README.md`, `specs/002-route-avalanche-risk/contracts/ui-route-planner.md`.

### 2026-12-22 — Feature 002, fase 4 (US2): attrezzatura da portare
- **Tipo:** Feature (implementazione, fase 4 di 5)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T124–T134 e checkpoint) · branch `002-route-avalanche-risk`
- **Cosa:**
  - **Domain:** `EquipmentList.For(tratti)` dà sempre il kit obbligatorio (ARTVA, pala, sonda). In base ai problemi incrociati aggiunge:
    - zaino airbag e casco per neve fresca, neve ventata e strati deboli persistenti;
    - lampada frontale per la neve bagnata;
    - un consiglio senza oggetto per le valanghe di slittamento.
    
    Ogni suggerimento compare una volta con tutti i problemi che lo motivano; un flag segnala se il percorso ha tratti senza dati. La tabella è un dato del Domain (research R10).
  - **Application e Api:** `RouteAssessment.Equipment` e `EquipmentDto` nella risposta di `POST /api/route-assessments`.
  - **Frontend:** regione "Attrezzatura" con le liste "Obbligatoria", "Consigliata" ("Zaino airbag — per: neve ventata") e "Consigli". Se il percorso non incrocia problemi, compare un messaggio; se alcuni tratti non hanno dati, una nota. Test end-to-end con la fixture aggiornata.
- **Perché:** US2. L'utente sa cosa portare e perché, sempre con il kit obbligatorio.
- **Difetto corretto:** nel documento OpenAPI tutti gli enum risultavano `integer`, mentre l'API li invia come stringhe camelCase.
  - Causa: il generatore legge le opzioni JSON HTTP, non quelle dei controller.
  - Correzione: le due configurazioni condividono lo stesso convertitore, e `EnumAsStringSchemaTransformer` aggiunge `type: string`.
- **Verifica:**
  - backend 246, Vitest 142, Playwright 14; lint senza avvisi;
  - attrezzatura controllata con lo stack reale.
- **File principali:** `backend/src/Valanghe.Domain/Routes/Equipment*.cs`, `backend/src/Valanghe.Api/Dtos/EquipmentDto.cs`, `backend/src/Valanghe.Api/OpenApi/`, `backend/src/Valanghe.Api/Program.cs`, `frontend/src/features/route-planner/components/EquipmentPanel.tsx`, `frontend/src/features/route-planner/formatting/equipmentItem.ts`.

### 2026-12-22 — Feature 002, fase 3 (US1), parte frontend: pianificatore del percorso
- **Tipo:** Feature (implementazione, fase 3 di 5, parte frontend)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T087–T123 e checkpoint) · branch `002-route-avalanche-risk`
- **Cosa:**
  - **Pagina principale:** è il pianificatore (`features/route-planner/RoutePlanner.tsx`). Restano intestazione, stato del servizio e disclaimer della feature 001.
  - **Componenti:**
    - scelta della data dell'uscita e informazioni sul bollettino (fonte, licenza, validità, "scaduto");
    - mappa Leaflet/OpenTopoMap caricata in modo pigro. Si aggiunge un punto con un clic o con `Invio` al centro, indicato dal mirino; i marcatori si trascinano; i tratti hanno colore, spessore e tratteggio diversi per livello; il gruppo selezionato ha un alone ed è centrato;
    - elenco dei punti con comandi da tastiera: aggiungi al centro, sposta al centro, rimuovi, annulla, cancella;
    - valutazione: stato annunciato (`aria-live`), riepilogo, conteggi per livello, legenda, tratti segnalati con spiegazione completa e "Mostra sulla mappa", limite sui pendii sovrastanti, attribuzioni.
  - **Logica:**
    - `routeDraftReducer` per i punti e la data;
    - `useRouteAssessment` rivaluta dopo 500 ms e annulla la richiesta precedente;
    - client `fetchOutingDates` e `assessRoute`;
    - formattatori in italiano.
  - **Layout:** da 768 px in su la mappa sta a sinistra e i pannelli a destra; sotto i 768 px, colonna unica. Lo spazio della mappa è riservato (CLS).
  - **End-to-end:**
    - `layout.spec.ts` e `route-planner.spec.ts`: mouse, trascinamento, solo tastiera, percorso troppo lungo, axe WCAG 2.1 A/AA;
    - `home.spec.ts` aggiornato;
    - API e tile intercettate (`e2e/fixtures/`).
- **Perché:** US1 (MVP). L'utente disegna un percorso e vede dove il bollettino del giorno rende rilevante il rischio, e perché.
- **Scostamenti e difetti corretti** (dettagli nelle note "Esito" di tasks.md):
  - i link dell'attribuzione di Leaflet sono ora sottolineati: axe li segnalava con le tile vere (WCAG 1.4.1);
  - le prove con lo stack reale hanno mostrato quote, dislivello e pendenze con i decimali: ora si mostrano interi;
  - le stesse prove hanno mostrato l'alone di "Mostra sulla mappa" sopra i tratti: ora va sotto;
  - il trascinamento non si simula in jsdom: si verifica con l'end-to-end.
- **Verifica:**
  - Vitest 133/133, Playwright 13/13, backend 233/233; lint, tsc e build puliti;
  - scenari 2, 3, 5 e 6 del quickstart provati con lo stack reale.
- **File principali:** `frontend/src/features/route-planner/`, `frontend/src/app/App.tsx`, `frontend/src/main.tsx`, `frontend/e2e/`.

### 2026-12-22 — Feature 002, fase 3 (US1), parte backend: valutazione del percorso ed endpoint
- **Tipo:** Feature (implementazione, fase 3 di 5, parte backend)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T061–T086) · branch `002-route-avalanche-risk`
- **Cosa:**
  - **Domain (Routes):**
    - `PlannedRoute` divide il percorso in tratti di al massimo 50 m e rifiuta percorsi con meno di 2 punti o più lunghi di 30 km;
    - `OutingDatePolicy` ammette oggi e domani e propone domani se il suo bollettino è pubblicato;
    - `SegmentAssessment` è "valutato" oppure "dati non disponibili" con un motivo, e mai entrambi;
    - `RouteSummary` riporta lunghezza, dislivello positivo, quota massima, grado più alto e conteggi per livello;
    - `BulletinSource.BulletinPageFor` dà il link al bollettino originale.
  - **Application:**
    - `RouteAssessmentService` cerca il bollettino valido, localizza ogni tratto, campiona il terreno con una sola richiesta e classifica ogni tratto. Raccoglie anche le attribuzioni dei servizi valanghe attraversati e del terreno;
    - `OutingDatesService` restituisce le date dell'uscita;
    - `BulletinCalendar` calcola la data di oggi nel fuso Europe/Rome, condivisa con l'acquisizione.
  - **Infrastructure:** modello del terreno Mapterhorn:
    - decodifica le tile Terrarium WebP con SkiaSharp e interpola in modo bilineare;
    - scarica in parallelo le tile distinte;
    - tiene una cache dedicata limitata a `Terrain:CacheSizeTiles`;
    - una tile assente (404) diventa "dato mancante".
  - **Api:**
    - `GET /api/outing-dates` e `POST /api/route-assessments` con i DTO del contratto;
    - errori 400 `application/problem+json` con `errorCode` (`route-too-short`, `route-too-long`, `outing-date-not-allowed`, `invalid-coordinates`) tramite `RouteValidationExceptionHandler`.
- **Scostamenti** (dettagli nelle note "Esito" di tasks.md):
  - `equipment` manca ancora nella risposta (deviazione prevista, la chiude US2);
  - l'attribuzione della mappa resta al frontend;
  - lo User-Agent del terreno è coperto dal test dei default HTTP;
  - sono stati aggiunti test per il download parallelo, il limite della cache e l'attribuzione del terreno.
- **Verifica:** `dotnet test --solution Valanghe.slnx`: 233/233 verdi.
- **Perché:** è il motore della storia US1: dato un percorso e una data, ogni tratto riceve il livello di attenzione con il suo perché.
- **File principali:** `backend/src/Valanghe.Domain/Routes/`, `backend/src/Valanghe.Application/{Routes,Bulletins/BulletinCalendar.cs}`, `backend/src/Valanghe.Infrastructure/Sources/Mapterhorn/`, `backend/src/Valanghe.Api/{Controllers,Dtos,ErrorHandling}/`, `backend/tests/*`

### 2026-12-22 — Feature 002, fase 2: fondamenta (bollettini, micro-regioni, acquisizione)
- **Tipo:** Feature (implementazione, fase 2 di 5)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T009–T060) · branch `002-route-avalanche-risk`
- **Cosa:**
  - **Domain:** contesti Bulletins (bollettino, previsione per micro-regione con la regola R9 in `RegionForecast.Assess`, gradi di pericolo, problemi valanghivi, fasce di quota, mattina/pomeriggio) e Regions (micro-regioni). Il kernel condiviso Geography contiene `GeoPoint` e `Aspect`; `Aspect` è stato spostato qui perché serve sia ai bollettini sia al terreno;
  - **Application:** porte (`IBulletinSource`, `IBulletinRepository`, `IMicroRegionSource`, `IMicroRegionRepository`, `IMicroRegionLocator`) e servizi di acquisizione di bollettini (oggi e domani) e micro-regioni;
  - **Infrastructure:**
    - traduttore CAAML v6 dell'Euregio e sorgente HTTP;
    - sorgente delle micro-regioni EAWS (solo i poligoni in vigore);
    - locator con indice spaziale STRtree;
    - persistenza PostgreSQL (`bulletins` con previsioni in `jsonb`, `micro_regions`) e prima migrazione `InitialBulletinsAndRegions`;
    - worker in background ogni 15 minuti;
    - `DatabaseMigrator` attivo con `Database:MigrateOnStartup`;
  - registrazioni DI per area, con User-Agent `Valanghe-demo/1.0` e timeout di 10 s su tutti i client HTTP;
  - test di architettura su Domain e Application: 5 regole, caratterizzazioni già rispettate;
  - nei test dell'API l'host non avvia worker e migrazioni, così nessun test chiama le fonti reali o un database locale;
  - `.editorconfig`: CA1822 abbassato a `suggestion` (decisione dell'utente) e cartella `Migrations` marcata come codice generato, perché non si modifica a mano.
- **Scostamenti dal piano** (dettagli nelle note "Esito" di tasks.md):
  - il locator è asincrono;
  - la persistenza usa record dedicati e un DTO `jsonb` invece del complex type `ToJson()`;
  - i repository usano `IDbContextFactory` e sono singleton, quindi il worker non apre uno scope per giro;
  - `acquired_at` è omesso (YAGNI).
- **Verifica:**
  - `dotnet test --solution Valanghe.slnx`: 177/177 verdi.
  - Con l'API avviata sul database di sviluppo, al primo avvio compaiono 118 micro-regioni (v9.6.0) e il bollettino Euregio di oggi con 92 previsioni.
- **Nota operativa:** il container `valanghe-db-1` aveva perso l'inoltro della porta 5433; ricrearlo (`docker compose up -d --force-recreate db`) lo ripristina senza perdere i dati del volume.
- **Perché:** sono le fondamenta che servono a tutte le storie utente: bollettino del giorno sempre disponibile e localizzazione di un punto nella sua micro-regione.
- **File principali:** `backend/src/Valanghe.Domain/{Bulletins,Regions,Geography}/`, `backend/src/Valanghe.Application/{Bulletins,Regions}/`, `backend/src/Valanghe.Infrastructure/{Sources,Persistence,Repositories,Ingestion}/`, `backend/src/Valanghe.Infrastructure/DependencyInjection.cs`, `backend/tests/*`, `.editorconfig`

### 2026-12-22 — Feature 002, fase 1: setup
- **Tipo:** Feature (implementazione, fase 1 di 5)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` (T001–T008) · branch `002-route-avalanche-risk`
- **Cosa:**
  - pacchetti nuovi in `Directory.Packages.props`: EF Core con Npgsql 10.0.4, NetTopologySuite 2.6.0 e GeoJSON4STJ 4.0.0, SkiaSharp 3.119.4, `Microsoft.Extensions.*` 10.0.16 (Http, Caching.Memory, Logging.Abstractions, Hosting.Abstractions). Le versioni 11.x esistono ma sono per .NET 11;
  - progetti di test nuovi `Valanghe.Domain.Tests` e `Valanghe.Application.Tests`, aggiunti alla soluzione;
  - `dotnet-ef` 10.0.16 come tool locale (`.config/dotnet-tools.json`);
  - impostazioni delle fonti in `appsettings.json` (Euregio, micro-regioni EAWS al tag fissato v9.6.0, terreno Mapterhorn, intervallo di acquisizione, User-Agent `Valanghe-demo/1.0`); migrazioni all'avvio in Development;
  - frontend: `leaflet` 1.9.4, `react-leaflet` 5.0.0, `@types/leaflet`.
- **Scoperta:** nel repository eaws-regions le date di validità dei poligoni si chiamano `start_date` ed `end_date`; corretti research R5 e i task T042–T043.
- **Perché:** preparare dipendenze e progetti per il TDD della feature, senza ancora codice.
- **File principali:** `backend/Directory.Packages.props`, `backend/Valanghe.slnx`, i `.csproj`, `backend/src/Valanghe.Api/appsettings*.json`, `.config/dotnet-tools.json`, `frontend/package.json`

### 2026-12-22 — Analisi di coerenza della feature 002 e correzioni
- **Tipo:** Feature (fase di analisi)
- **Riferimenti:** `specs/002-route-avalanche-risk/` · branch `002-route-avalanche-risk`
- **Cosa:** `/speckit-analyze` ha trovato 1 problema critico, 3 alti e 7 medi; l'utente ha approvato le correzioni.
  - **TDD (critico):** clic, trascinamento e centratura della mappa passano in moduli puri con i loro test (T115–T116); il CSS del layout nasce da un test end-to-end che fallisce (`at 1024 px the panels are beside the map`, T119–T120).
  - **Test:** corretto il valore atteso della distanza in T011 (1° di latitudine = 111 194,9 m); aggiunte ai task Green le citazioni dei campi vincolati del data model.
  - **Validità del bollettino:** `IsValidAt` diventa `IsExpiredAt`; un bollettino pubblicato prima dell'inizio della validità non è scaduto. Nel contratto `isCurrentlyValid` diventa `isExpired`.
  - **Fasce di quota:** limiti numerici inclusi; se nessun grado copre la quota del tratto, il motivo è `noRating` (`RegionForecast.IsRatedAt`).
  - **Mattina e pomeriggio:** nuovo `TerrainAssessment.DangerLevelPeriod` e `dangerLevelPeriod` nel contratto, per dire in quale parte della giornata vale il grado (FR-014).
  - **Accessibilità:** i test axe bloccano tutte le violazioni WCAG 2.1 A e AA, come chiede SC-008, anche in `home.spec.ts`.
  - **Altro:** deviazione temporanea dichiarata per `equipment` in US1 (chiusa da T128); voce del registro a ogni checkpoint di fase; test di architettura per Geography.
- **Decisione dell'utente:** confermato il nucleo condiviso **Geography** (`GeoPoint`, `ElevationGrid`, `TerrainSample`), registrato nel Constitution Check del piano.
- **Rinviato:** emendamento PATCH della constitution (`IClock` → `TimeProvider`, elenco dei bounded context), da fare con `/speckit-constitution`; i 7 punti di gravità LOW dell'analisi non sono stati applicati.
- **Perché:** eliminare le incoerenze prima di `/speckit-implement`, in particolare i passi che Probity avrebbe bloccato.
- **File principali:** `tasks.md`, `data-model.md`, `plan.md`, `contracts/openapi.yaml`, `contracts/ui-route-planner.md`, `quickstart.md`

### 2026-12-22 — Task della feature 002: rischio valanghe lungo un percorso
- **Tipo:** Feature (fase dei task)
- **Riferimenti:** `specs/002-route-avalanche-risk/tasks.md` · branch `002-route-avalanche-risk`
- **Cosa:** generati 140 task in 5 fasi:
  - Setup (8): pacchetti, progetti di test di Domain e Application, `dotnet-ef` locale, impostazioni delle fonti;
  - Foundational (52): modello del bollettino nel Domain, porte, acquisizione Euregio ed EAWS, EF Core con la prima migrazione, servizio in background, regole di architettura di Domain e Application;
  - US1 (63): percorso, valutazione, terreno Mapterhorn, endpoint, pianificatore nel frontend, end-to-end;
  - US2 (11): attrezzatura dal Domain all'interfaccia;
  - Polish (6).
  
  Ogni comportamento è una coppia Red → Green + Refactor; i campi vincolati citano `data-model.md`. Le note su Probity raccolgono le lezioni della feature 001.
- **Piano approvato dall'utente:** bounded context Routes e tabella dell'attrezzatura (research R10).
- **Correzione del design:** `GeoPoint`, `ElevationGrid` e `TerrainSample` passano in un nucleo condiviso `Geography`, e `AttentionLevel` e `TerrainAssessment` in Bulletins. Così Bulletins non dipende da Routes. Una previsione può non avere un grado (`no_rating`) e allora produce "dati non disponibili". Aggiornati `data-model.md` e `plan.md`.
- **Perché:** rende eseguibile il piano rispettando il TDD imposto da constitution e Probity.
- **File principali:** `specs/002-route-avalanche-risk/tasks.md`, `data-model.md`, `plan.md`

### 2026-12-22 — Piano tecnico della feature 002: rischio valanghe lungo un percorso
- **Tipo:** Feature (fase di pianificazione)
- **Riferimenti:** `specs/002-route-avalanche-risk/` · branch `002-route-avalanche-risk`
- **Cosa:** scritti piano, ricerca, data model, contratti (OpenAPI di `GET /api/outing-dates` e `POST /api/route-assessments`, contratto UI del pianificatore) e quickstart.
  - **Fonti, verificate sui dati reali:**
    - bollettini CAAML v6 Euregio da `static.avalanche.report`, per data di validità (CC BY 4.0, User-Agent univoco);
    - confini delle micro-regioni EAWS (CC0);
    - terreno dalle tile Terrarium di Mapterhorn (zoom 14, circa 3 m; fonti ufficiali a 1–10 m);
    - mappa OpenTopoMap (CC BY-SA).
  - **Backend:**
    - acquisizione ogni 15 minuti in background;
    - primo uso di EF Core: tabelle `bulletins`, con previsioni in JSONB, e `micro_regions`;
    - micro-regioni trovate in memoria con NetTopologySuite, senza PostGIS;
    - pendenza ed esposizione col metodo di Horn su una griglia di 10 m, nel Domain;
    - classificazione in `RegionForecast.Assess`;
    - nuovo bounded context Routes.
  - **Frontend:** Leaflet 1.9 + react-leaflet 5, disegno anche da tastiera, mappa caricata in differita.
  - **Attrezzatura (proposta):** airbag e casco per neve fresca, neve ventata e strati deboli persistenti; frontale per neve bagnata; un consiglio senza oggetti per le valanghe di slittamento.
- **Decisione dell'utente:** il limite del bosco ("treeline"), che il bollettino usa senza un valore in metri, vale come fascia prudente 1800–2200 m. Registrata anche nella spec (Clarifications, Edge Cases).
- **Perché:** traduce la spec in scelte tecniche verificate prima di scrivere i task. ImageSharp è stato scartato perché dalla versione 4 richiede una chiave di licenza in fase di build; MapLibre perché è più pesante per l'LCP; PostGIS perché è superfluo per circa 90 poligoni.
- **File principali:** `specs/002-route-avalanche-risk/plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `spec.md`

### 2026-12-22 — Chiarimenti sulla spec della feature 002
- **Tipo:** Feature (fase di chiarimento, `/speckit-clarify`)
- **Riferimenti:** `specs/002-route-avalanche-risk/spec.md` · branch `002-route-avalanche-risk`
- **Cosa:** l'utente ha deciso cinque regole di dominio, integrate nei requisiti:
  - **Pendenza:** soglia unica di 30° per ogni grado. La soglia che scende al crescere del grado, sul modello del metodo di riduzione, è rinviata.
  - **Gradi 4 e 5:** un tratto ripido almeno 30° è almeno "da valutare" anche senza problemi valanghivi corrispondenti (FR-012, FR-013, nuovo scenario 7 di US1).
  - **Mattina e pomeriggio:** vale la situazione più severa, con la parte della giornata indicata nella spiegazione (FR-014).
  - **Pendii sopra il percorso:** non valutati; ogni valutazione dichiara il limite (FR-022).
  - **Data proposta:** domani se il suo bollettino è già pubblicato, altrimenti oggi (FR-005).
- **Perché:** fissare le regole di classificazione prima del piano, perché ne derivano i test di accettazione e il modello del Domain.
- **File principali:** `specs/002-route-avalanche-risk/spec.md`

### 2026-12-22 — Spec della feature 002: rischio valanghe lungo un percorso pianificato
- **Tipo:** Feature (fase di specifica)
- **Riferimenti:** `specs/002-route-avalanche-risk/` · branch `002-route-avalanche-risk`
- **Cosa:** scritta la specifica del cuore del prodotto, in due storie:
  - **US1 (P1):** l'utente sceglie la data dell'uscita (oggi o domani), disegna il percorso sulla mappa e vede ogni tratto classificato come "critico", "da valutare", "nessuna corrispondenza" o "dati non disponibili". La classificazione confronta quota, esposizione e pendenza del tratto con i problemi valanghivi del bollettino della sua micro-region. Ogni segnalazione ha una spiegazione; fonte, pubblicazione e validità sono sempre visibili.
  - **US2 (P2):** lista dell'attrezzatura con il kit obbligatorio (ARTVA, pala, sonda) e suggerimenti motivati dai problemi valanghivi incrociati.
- **Decisioni dell'utente prese prima della spec:**
  - una sola fonte pilota EAWS (Euregio Tirolo–Alto Adige–Trentino);
  - percorso solo disegnato sulla mappa;
  - rischio valutato con quota + esposizione + pendenza;
  - kit obbligatorio + suggerimenti.
- **Default documentati nelle Assumptions:**
  - soglia di pendenza a 30°;
  - mattina/pomeriggio: si usa la situazione più severa;
  - tratti di massimo 50 m e percorsi di massimo 30 km.
  - Limite dichiarato: non si valutano i pendii sovrastanti il percorso.
- **Perché:** dà vita all'app, trasformando il bollettino del giorno in indicazioni concrete sul percorso che l'utente intende fare.
- **File principali:** `specs/002-route-avalanche-risk/spec.md`, `specs/002-route-avalanche-risk/checklists/requirements.md`, `.specify/feature.json`, `PROJECT_DOCUMENTATION.md`

### 2026-12-21 — Istruzioni aggiuntive per il validatore TDD di Probity
- **Tipo:** Fix puntuale (configurazione, autorizzata dall'utente)
- **Riferimenti:** branch `001-project-skeleton`
- **Cosa:** `enforceTdd()` riceve un'appendice alle istruzioni di default (`TDD_PROJECT_ADDENDUM` in `probity.config.ts`). L'appendice ribadisce tre punti:
  - un nuovo test non va visto fallire prima di essere scritto;
  - dopo un errore di compilazione si può scrivere lo stub del simbolo mancante, purché non implementi il comportamento atteso;
  - l'assenza di messaggi dell'utente nella sessione non è un indizio di niente.
- **Perché:**
  - Il validatore, un modello senza ragionamento che vede gli ultimi 10 eventi, bloccava passi consentiti dalle sue stesse regole: nuovi test e stub dopo un errore di compilazione.
  - L'autorizzazione caso per caso in chat non funziona. Probity 1.10.1 legge dalla trascrizione solo i messaggi utente salvati come lista di blocchi, mentre questa app li salva come testo semplice, quindi il validatore non vede mai i messaggi dell'utente.
  - Le altre regole non cambiano.
- **File principali:** `probity.config.ts`

### 2026-12-21 — Implementazione della feature 001
- **Tipo:** Feature
- **Riferimenti:** `specs/001-project-skeleton/tasks.md` · branch `001-project-skeleton`
- **Cosa:**
  - **Phase 1 completata (T001–T016):**
    - `.gitignore`, `.editorconfig`;
    - soluzione `backend/Valanghe.slnx` con 4 progetti di produzione e 3 di test, `global.json`, `Directory.Build.props`, `Directory.Packages.props`, `appsettings*`, `launchSettings`;
    - `compose.yaml` e `.env.example`;
    - configurazione del frontend: `package.json`, `tsconfig`, Vite/Vitest, ESLint, Playwright, `src/test/setup.ts`;
    - script radice `dev`, `test`, `lint`;
    - dipendenze installate.
  - **Phase 2 avviata (T017–T020):** `Program.cs` con ProblemDetails, guidato dai test `GetUnknownRoute_Returns404AsProblemDetails` (Red visto fallire, poi Green) e `UnhandledException_Returns500AsProblemDetailsWithoutStackTrace` (passato subito: caratterizzazione). Suite backend verde, 2 test.
  - **Phase 2 completata (T021–T023):**
    - `Program.cs` registra `AddOpenApi()` e, solo in Development, `MapOpenApi()` e `MapScalarApiReference()`.
    - `OpenApiDocument_IsServedInDevelopment` e `ScalarUi_IsServedInDevelopment` sono stati visti fallire con 404, poi sono passati.
    - `OpenApiDocument_IsNotServedInProduction` è passato subito: caratterizzazione.
    - Suite backend verde, 5 test. I progetti Infrastructure e Architecture non hanno ancora test e chiudono con il codice 8 di Microsoft Testing Platform ("nessun test eseguito").
  - **Phase 3, backend (T024–T040):**
    - `DatabaseHealthCheck` esegue `SELECT 1` dal `NpgsqlDataSource` e restituisce `Unhealthy` sulle `NpgsqlException`.
    - `AddInfrastructure` registra il data source dalla connection string `Valanghe`, che è obbligatoria, e il check `database` con timeout di 3 s.
    - `GET /api/health` restituisce il report (`status`, `checkedAt` dal `TimeProvider`, `components`) con 200, oppure 503 se lo stato è `unhealthy`. È documentato in OpenAPI con entrambe le risposte.
    - Test su PostgreSQL reale con Testcontainers. Suite backend verde, 14 test.
  - **T041, verifica di `npm run dev` (Phase 3 completata):**
    - Su questa macchina un PostgreSQL 16 locale, installato come servizio Windows, occupava la porta 5432. Docker pubblica comunque il container sulla stessa porta senza errori, ma le connessioni a `localhost:5432` arrivavano al Postgres locale, e `/api/health` rispondeva 503 per password errata.
    - Su indicazione dell'utente ("usa docker") resta il database del container, con la **porta di default 5433**. Ho aggiornato `compose.yaml`, `.env.example`, `appsettings.Development.json`, research R10–R11, il quickstart (scenario 8) e tasks.
    - Dopo la correzione:
      - `GET /api/health` → 200 `healthy`, anche tramite il proxy Vite;
      - con il db fermo → 503 `unhealthy`;
      - 404 in `problem+json`;
      - OpenAPI e Scalar raggiungibili.
  - **Phase 4, frontend (T042–T062):**
    - `fetchSystemStatus` interroga `/api/health` con timeout di 5 s e traduce il report in `SystemStatusView` (`operational`, `impaired` con i componenti coinvolti, `unavailable`). Non propaga eccezioni: errori di rete, timeout, codici diversi da 200/503 e corpi non validi diventano `unavailable`.
    - `describeSystemStatus` produce i testi del contratto UI per ogni stato, compreso `checking`.
    - `SystemStatus` mostra i testi in una regione `role="status"` con `aria-live="polite"`. `Disclaimer` mostra il disclaimer.
    - `App` compone intestazione, stato e disclaimer; `main.tsx` le passa `fetchSystemStatus`. `index.html` ha `lang="it"` e titolo "Valanghe".
    - Test: 23 unitari (Vitest) e 4 end-to-end (Playwright con API simulata): pagina operativa, API irraggiungibile, nessuno scorrimento a 360 px, nessuna violazione axe serious o critical. Gli ultimi tre sono caratterizzazioni.
    - Verifica manuale con lo stack reale (quickstart, scenario 4): "Servizio operativo"; con il database fermo "Servizio con problemi / Database non raggiungibile"; con l'API ferma "Servizio non disponibile al momento / Riprova più tardi.".
    - **Scostamenti:**
      - `app.css` non è stato creato: nessun test lo richiedeva, e la pagina usa gli stili predefiniti del browser;
      - niente icona di stato, che il contratto dichiara facoltativa;
      - `loadStatus` è una prop obbligatoria di `App`, senza default.
  - **Phase 5, test di architettura e `npm test` (T063–T066):**
    - `LayerDependencyTests` (ArchUnitNET) verifica due regole sugli assembly di produzione: Infrastructure non dipende dall'Api; i controller non dipendono da Infrastructure. Sono caratterizzazioni di vincoli già rispettati.
    - `npm test` alla radice esegue 16 test backend, 23 unitari frontend e 4 end-to-end: exit code 0 in 35–71 s (SC-005: meno di 5 minuti). Facendo fallire di proposito gli end-to-end (Playwright puntato a una cartella di browser inesistente, senza toccare file) esce con codice 1.
    - **Scostamento, deciso dall'utente:** il piano prevedeva tipi di prova che violano le regole (`Samples/`) e test di rilevamento per ogni regola. Erano test dei test e hanno causato blocchi ripetuti di Probity. Le regole di Domain e Application sono **rinviate** alla prima feature che aggiunge tipi a quei layer, oggi vuoti; per le altre restano solo i test di guardia, senza `LayerRules` né `Samples/`.
  - **Phase 6, rifinitura (T067–T070, 2026-12-22):**
    - `README.md` alla radice: descrizione, disclaimer, prerequisiti, preparazione, comandi, indirizzi, variabili d'ambiente, metodologia.
    - Passata di Clean Code: tolti export non usati, estratta la costante `UNAVAILABLE` in `fetchSystemStatus`, classi di test tutte `sealed`. Lint senza avvisi, `npm test` verde.
    - Validazione del quickstart (esiti in `tasks.md`, T069): scenari 1–5 e 8 superati. Lo scenario 6 è manuale, riservato a una persona. Per lo scenario 7, Lighthouse non è installato: con le API Performance del browser, senza throttling, LCP 88 ms, CLS 0,003 e TBT 0 ms. Il Lighthouse Mobile resta da eseguire.
    - Quickstart aggiornato: scenario 6 senza test di rilevamento; scenario 8 con il lock di Vite 8, che ferma un secondo Vite dello stesso progetto prima del controllo della porta.
  - **Deviazione dal piano:** test su Microsoft Testing Platform invece di VSTest, perché l'SDK .NET 10 lo richiede (research R8 aggiornato).
- **Interruzione:**
  - Primo stop a T021: Probity ha bloccato la creazione di un nuovo file di test (`OpenApiDocumentTests.cs`), sostenendo che il test non era stato visto fallire prima di essere scritto. Lo stesso era successo con `ProblemDetailsTests.cs`, passato al secondo tentativo con il consenso dell'utente.
  - Alla ripresa la creazione del file è passata. Probity ha però bloccato tre volte l'aggiunta di `ScalarUi_IsServedInDevelopment`:
    - la prima volta a ragione, perché il test usava una costante non ancora definita;
    - le altre due chiedendo di vedere il test fallire prima ancora di scriverlo.
  - L'utente ha scelto di fermarsi per rivedere Probity. Il validatore di Probity è un modello senza ragionamento, che vede solo gli ultimi 10 eventi e a volte contraddice le proprie regole (aggiungere un test non richiede di vederlo fallire prima). L'utente aveva scelto l'autorizzazione esplicita in chat per i singoli casi. Si è poi visto che Probity non legge i messaggi dell'utente, e l'utente ha autorizzato le istruzioni aggiuntive (voce sopra).
- **Perché:** implementazione dello scheletro del progetto.
- **File principali:** `backend/`, `frontend/` (in Phase 4: `src/features/system-status/`, `src/shared/ui/`, `src/app/`, `src/main.tsx`, `index.html`, `e2e/home.spec.ts`; in Phase 5: `backend/tests/Valanghe.ArchitectureTests/`), `README.md`, `compose.yaml`, `.env.example`, `package.json`, `.gitignore`, `.editorconfig`, `specs/001-project-skeleton/research.md`, `specs/001-project-skeleton/tasks.md`

### 2026-12-21 — Correzioni dopo l'analisi della feature 001
- **Tipo:** Feature (correzione degli artefatti dopo `/speckit-analyze`)
- **Riferimenti:** `specs/001-project-skeleton/` · branch `001-project-skeleton`
- **Cosa:**
  - **D1 (CRITICAL):** riscritti i task T063–T065. Ogni regola dei layer ha un test di rilevamento su tipi di prova nel progetto di test (`Samples/`) e un test di guardia sugli assembly reali; niente più violazioni temporanee nel codice di produzione. Aggiornati research R7 e lo scenario 6 del quickstart.
  - **D2:** aggiunto INP ≤ 200 ms a SC-008 (in laboratorio, TBT ≤ 200 ms come indicatore), al piano, a research R12, al quickstart e a T069.
  - **C1:** timeout del frontend con `AbortController` + `setTimeout` invece di `AbortSignal.timeout`, per test deterministici con i timer simulati (T046, T047, research R9).
  - **C2:** aggiunto lo scenario 8 "porta occupata" al quickstart e a T069.
  - **D3 (decisione dell'utente):** i progetti di test di Domain e Application si creano con il primo codice di quei layer. "Un progetto di test per layer" vale quindi per i layer che hanno codice (research R1).
- **Perché:**
  - D1: la verifica precedente richiedeva codice di produzione senza test, vietato dal Principio I e bloccato da Probity.
  - D2: la constitution chiede anche INP.
  - C1: il timeout precedente era difficile da testare in modo affidabile.
  - C2: un edge case della spec non aveva nessuna verifica.
- **File principali:** `specs/001-project-skeleton/spec.md`, `plan.md`, `research.md`, `tasks.md`, `quickstart.md`

### 2026-12-21 — Task della feature 001: scheletro del progetto
- **Tipo:** Feature (fase dei task)
- **Riferimenti:** `specs/001-project-skeleton/tasks.md` · branch `001-project-skeleton`
- **Cosa:** generati 70 task in 6 fasi:
  - Setup: configurazione senza comportamento;
  - Foundational: host, ProblemDetails, OpenAPI;
  - US1: health check del database e `/api/health`;
  - US2: pagina iniziale e test end-to-end;
  - US3: test di architettura e `npm test`;
  - Polish.
  
  Ogni comportamento è una coppia di task Red → Green + Refactor; i campi vincolati citano `data-model.md`.
- **Perché:** rende eseguibile il piano rispettando il TDD imposto da constitution e Probity: i file di configurazione precedono i test, i file di codice nascono da un test che fallisce.
- **File principali:** `specs/001-project-skeleton/tasks.md`

### 2026-12-21 — Piano tecnico della feature 001: scheletro del progetto
- **Tipo:** Feature (fase di pianificazione)
- **Riferimenti:** `specs/001-project-skeleton/` · branch `001-project-skeleton`
- **Cosa:** scritti piano tecnico, ricerca delle decisioni, data model, contratti (OpenAPI di `GET /api/health` e contratto UI della pagina iniziale) e guida di verifica.
  - **Backend:** quattro progetti, uno per layer; controllo di stato tramite controller e health check del database con timeout di 3 s (200/503); ProblemDetails; OpenAPI + Scalar; `TimeProvider` per il tempo; test xUnit v3, Testcontainers e ArchUnitNET.
  - **Frontend:** React 19 + Vite 8 + TypeScript 6.0, con pagina iniziale accessibile; test Vitest e Playwright + axe.
  - **Comandi:** `npm run dev` (database in Docker Compose, backend e frontend con `concurrently`) e `npm test` alla radice.
- **Perché:** traduce la spec in scelte tecniche verificate prima di scrivere i task.
  - **EF Core e migrazioni** sono rinviati alla prima entità (YAGNI).
  - **TypeScript** resta alla 6.0 perché `typescript-eslint` non supporta ancora la 7.
  - **.NET Aspire** è stato scartato perché fuori dallo stack della constitution.
- **Decisione dell'utente:** `TimeProvider` (BCL) è l'astrazione del tempo per tutto il backend, al posto di una porta `IClock` personalizzata (research R6).
- **File principali:** `specs/001-project-skeleton/plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`

### 2026-12-21 — Spec della feature 001: scheletro del progetto
- **Tipo:** Feature (fase di specifica)
- **Riferimenti:** `specs/001-project-skeleton/` · branch `001-project-skeleton`
- **Cosa:** scritta la specifica dello scheletro funzionante: database, backend e frontend avviabili con un solo comando; controllo di stato del backend con verifica del database; pagina iniziale con disclaimer e stato del servizio; un comando per tutti i test, compresi i test di architettura. Chiariti con l'utente tre punti: database incluso, avvio con un comando, CI rinviata a una feature separata.
- **Perché:** è la base da cui partiranno tutte le feature sui bollettini. Non contiene ancora codice: il prossimo passo è `/speckit-plan`.
- **File principali:** `specs/001-project-skeleton/spec.md`, `specs/001-project-skeleton/checklists/requirements.md`, `.specify/feature.json`

### 2026-12-21 — Niente firma di Claude nei commit
- **Tipo:** Fix puntuale
- **Riferimenti:** —
- **Cosa:** rimossa la riga `Co-Authored-By` di Claude dal commit iniziale (ora `794062c`); aggiunte in `CLAUDE.md` la regola che vieta attribuzioni a Claude in commit e pull request e la convenzione dei messaggi di commit (italiano, prefisso convenzionale).
- **Perché:** richiesta dell'utente.
- **File principali:** `CLAUDE.md`

### 2026-12-21 — Constitution v1.1.1: eccezione per le migrazioni EF Core
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md` (Principio IV)
- **Cosa:** ammessi `dotnet ef migrations add` e `dotnet ef migrations remove` come unica eccezione al divieto di generare file dalla shell. Le migrazioni non si modificano a mano; le entità che le originano seguono il TDD; ogni migrazione ha test di integrazione su PostgreSQL. Aggiornato `CLAUDE.md`.
- **Perché:** decisione dell'utente. Le migrazioni sono codice generato, che non ha senso scrivere in TDD, e scriverle a mano sarebbe lento e soggetto a errori.
- **File principali:** `.specify/memory/constitution.md`, `CLAUDE.md`

### 2026-12-21 — Constitution v1.1.0: stack e architettura
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md`
- **Cosa:**
  - Aggiunto il Principio VII "Architettura Domain-Driven a layer": monolite, layer Api (Controllers, Dtos) → Application (Services, porte) → Domain ← Infrastructure (Persistence, Repositories, Sources, Ingestion), modello anemico vietato, bounded context Bulletins e Regions come cartelle, tempo iniettato, test di architettura.
  - Aggiunta la sezione "Stack tecnologico": .NET 10, PostgreSQL con EF Core, React + Vite + TypeScript, xUnit/Testcontainers, Vitest/Playwright, monorepo `backend/` + `frontend/`; identificatori in inglese.
  - Esteso il Principio IV: vietato lo scaffolding da shell (`dotnet new`, generatori); i file di progetto si scrivono con `Write`.
  - Aggiornato `CLAUDE.md` di conseguenza.
- **Perché:** decisioni prese con l'utente prima della prima feature. Il backend è separato per mostrare competenze .NET e DDD; il monolite evita complessità non necessarie.
- **Decisione aperta:** come generare le migrazioni EF Core senza usare la shell (risolta nella v1.1.1).
- **File principali:** `.specify/memory/constitution.md`, `CLAUDE.md`, `PROJECT_DOCUMENTATION.md`

### 2026-12-21 — Constitution del progetto v1.0.0
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md`
- **Cosa:** ratificata la prima constitution, con sei principi: TDD non negoziabile imposto da Probity; Clean Code nel refactor; Spec-Driven Development e registro delle modifiche; divieto di modificare file dalla shell; dati affidabili e trasparenti (fonte ufficiale, orario, validità, mai dati inventati, scala EAWS a 5 gradi); qualità da portfolio (WCAG 2.1 AA, responsive da 360 px, Core Web Vitals "buoni"). Aggiunte le sezioni su vincoli, quality gate e governance (emendamenti solo su richiesta dell'utente, versionamento semantico).
- **Perché:** fissare le regole che `/speckit-plan` e `/speckit-analyze` verificano in ogni feature. Lo stack resta da scegliere in `/speckit-plan`.
- **File principali:** `.specify/memory/constitution.md`

### 2026-12-18 — Enforcement del TDD con Probity
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:**
  - Installato Probity (`@nizos/probity` 1.10.1) come dipendenza di sviluppo, con un `package.json` minimo.
  - Configurato `enforceTdd` su tutti i file di codice e `forbidCommandPattern` per bloccare le scritture di file da shell.
  - Registrati gli hook `PreToolUse` in `.claude/settings.json`.
  - Aggiunto un ponte per lo strumento PowerShell, che Probity non intercetta nativamente.
  - Aggiornato `CLAUDE.md` con tre regole: red → green → refactor per ogni task, divieto assoluto di modificare file da shell, principi del Clean Code obbligatori nel refactor. Aggiunto `node_modules/` al `.gitignore`.
- **Perché:** imporre il TDD in modo verificabile e non aggirabile, e garantire la qualità del codice nella fase di refactor.
- **Verifica:**
  - 22 casi simulati passati: comandi vietati bloccati, comandi leciti consentiti, sia in Bash sia in PowerShell.
  - Hook dal vivo: `tee` e `Set-Content` bloccati.
  - Il 2026-12-21, dopo `claude auth login`, verificato il validatore TDD: la scrittura di `src/sum.ts` senza test è stata bloccata dal vivo per assenza della fase Red; la scrittura di un nuovo test (`src/sum.test.ts`, simulata) è consentita.
- **File principali:** `package.json`, `package-lock.json`, `probity.config.ts`, `.claude/settings.json`, `.claude/hooks/probity-powershell.mjs`, `CLAUDE.md`, `.gitignore`

### 2026-12-18 — Regole di workflow e registro modifiche
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:** aggiunto `CLAUDE.md`, che impone Spec Kit per feature e bug fix ed esonera dalla spec i fix puntuali; creato questo file come registro di tutte le modifiche; installata l'estensione Spec Kit `bug` (v1.0.2).
- **Perché:** rendere tracciabile ogni modifica e tenere le feature e i bug fix sotto un processo guidato da specifiche.
- **File principali:** `CLAUDE.md`, `PROJECT_DOCUMENTATION.md`, `.specify/extensions/bug/`, `.claude/skills/speckit-bug-*`

### 2026-12-18 — Setup iniziale del progetto
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:** inizializzato il repository git (branch `main`); aggiornata la CLI Specify da 0.1.13 alla release v1.5.1, presa dal repository ufficiale; inizializzato Spec Kit con integrazione Claude Code, script `sh` ed estensione `git`; aggiunto `.gitignore`.
- **Perché:** predisporre il progetto allo Spec-Driven Development. La vecchia CLI non riusciva più a scaricare i template.
- **File principali:** `.specify/`, `.claude/skills/`, `.gitignore`

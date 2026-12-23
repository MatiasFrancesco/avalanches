# Quickstart: verifica della feature 002 (rischio valanghe lungo un percorso)

Guida per verificare la feature da capo a fondo. Rimanda a [contracts/](./contracts/) e a [data-model.md](./data-model.md) per i dettagli. I comandi sono per Git Bash o PowerShell dalla radice del repository.

## Prerequisiti

- Gli stessi della feature 001: Node ≥ 22, SDK .NET 10, Docker. Vedi il [README](../../README.md).
- Accesso a Internet per l'avvio dell'app: bollettini (static.avalanche.report), micro-regioni (gitlab.com), terreno (tiles.mapterhorn.com), mappa (tile.opentopomap.org). I test automatici **non** usano la rete.
- Strumento EF Core locale: `dotnet tool restore` (manifest `.config/dotnet-tools.json`).

## Scenario 1 — Tutti i test (SC-003, SC-004, SC-007)

```powershell
npm test
```

**Atteso:** exit code 0. Comprende Domain.Tests, Application.Tests, Infrastructure.Tests (con Testcontainers), Api.Tests, ArchitectureTests (ora anche le regole di Domain e Application), Vitest e Playwright.

## Scenario 2 — Acquisizione dei bollettini (FR-001…FR-004, SC-006)

1. `npm run dev`. Le migrazioni si applicano all'avvio in Development.
2. Entro un minuto, nel log dell'API compaiono l'acquisizione delle micro-regioni (AT-02, AT-07, IT-32-BZ, IT-32-TN) e del bollettino di oggi.
3. `curl http://localhost:5080/api/outing-dates`

**Atteso:** due date (oggi e domani, fuso Europe/Rome). Oggi ha il bollettino con fonte, licenza e validità dalle 17:00 di ieri alle 17:00 di oggi. Dopo le 17:00 anche domani ha un bollettino, e `proposedDate` è domani; prima delle 17:00 domani ha `bulletin: null` e `proposedDate` è oggi. Il confronto con avalanche.report (stessa data) dà gli stessi gradi.

## Scenario 3 — Valutazione via API (FR-010…FR-016)

Con l'ambiente avviato, invia un percorso in salita su un versante ripido del Tirolo o dell'Alto Adige (per esempio con lo `/scalar` dell'API, `POST /api/route-assessments`), con `outingDate` uguale alla `proposedDate`.

**Atteso:**
- 200, con tratti di al massimo 50 m in ordine e `distanceFromStartMeters` crescente.
- Ogni tratto ha `regionId`, `terrain` e `dangerLevel`, oppure un `unavailabilityReason`.
- I tratti `critical` hanno pendenza ≥ 30° e almeno un `matchedProblems` la cui fascia e le cui esposizioni contengono quota ed esposizione del tratto (controllo a mano su 2–3 tratti contro il bollettino originale).
- `equipment.mandatory` contiene ARTVA, pala, sonda; ogni suggerimento ha `motivatedBy` non vuoto.

## Scenario 4 — Errori di validazione (FR-009, R11)

| Richiesta | Atteso |
|---|---|
| un solo punto | 400, `errorCode: route-too-short` |
| due punti a 40 km di distanza | 400, `errorCode: route-too-long` |
| `outingDate` tra tre giorni | 400, `errorCode: outing-date-not-allowed` |
| latitudine 95 | 400, `errorCode: invalid-coordinates` |
| percorso a Milano | 200, tutti i tratti `dataUnavailable` con `regionNotCovered` |

## Scenario 5 — Pianificazione nel browser con il mouse (US1, US2)

1. Apri http://localhost:5173. È selezionata la data proposta e compare il bollettino con fonte, pubblicazione e validità.
2. Clicca 4–5 punti lungo una salita sulla mappa.

**Atteso:**
- entro 5 s (SC-002) la mappa colora i tratti, con linee diverse anche per spessore e tratteggio, e la legenda;
- "Tratti segnalati" elenca i tratti critici e da valutare con spiegazione completa; "Mostra sulla mappa" centra il tratto;
- il riepilogo mostra lunghezza, dislivello, quota massima e grado più alto;
- "Attrezzatura" mostra il kit obbligatorio e i suggerimenti con i problemi che li motivano;
- sono visibili il disclaimer, il limite sui pendii sovrastanti e le attribuzioni (servizi valanghe, terreno, mappa).

Trascina un punto, poi cambia data: la valutazione si aggiorna (FR-015).

## Scenario 6 — Solo tastiera (FR-006, SC-008)

1. Con `Tab` arriva alla scelta della data e poi alla mappa.
2. Sposta la mappa con le frecce, aggiungi 3 punti con `Invio`, sposta il punto 2 con "Sposta al centro della mappa", rimuovi l'ultimo.
3. Raggiungi l'elenco dei tratti segnalati e l'attrezzatura.

**Atteso:** tutto il flusso riesce senza mouse, il focus è sempre visibile e i messaggi di stato vengono annunciati (regione `aria-live`).

## Scenario 7 — Fonte non raggiungibile (FR-004, Edge Cases)

1. Con il bollettino di oggi già acquisito, ferma l'API e riavviala con la variabile d'ambiente `Sources__Euregio__BaseUrl=http://127.0.0.1:1`.
2. Valuta un percorso per oggi.

**Atteso:** la valutazione usa il bollettino salvato; nel log compaiono errori di acquisizione; nessun dato viene cancellato. Dopo le 17:00, il bollettino di oggi risulta "Bollettino scaduto" e i tratti sono "dati non disponibili".

## Scenario 8 — Accessibilità e prestazioni (SC-008, SC-009)

1. `npm --prefix frontend run build` e `npm --prefix frontend run preview`.
2. In Chrome DevTools: Lighthouse, modalità Mobile, sulla pagina principale.

**Atteso:** LCP ≤ 2,5 s, CLS ≤ 0,1, TBT ≤ 200 ms (indicatore di laboratorio per l'INP). I test Playwright verificano 360 px e axe (nessuna violazione delle regole WCAG 2.1 A e AA, di qualunque gravità).

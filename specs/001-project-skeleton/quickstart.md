# Quickstart e verifica: Scheletro del progetto

Guida per verificare end-to-end che la feature funziona. I dettagli dei contratti sono in [contracts/](./contracts/); i comandi esatti saranno anche nel `README.md` alla radice.

## Prerequisiti

- Docker Desktop (o Docker Engine con Compose v2) **in esecuzione**
- .NET SDK 10.0.4xx
- Node.js ≥ 22
- Porte libere: 5433 (database; sovrascrivibile con `VALANGHE_DB_PORT`), 5080 (backend), 5173 (frontend)

## Preparazione (una volta)

Dalla radice del repository:

```powershell
npm install
```

```powershell
npm --prefix frontend install
```

```powershell
npx --prefix frontend playwright install chromium
```

## Scenario 1: avvio con un comando (User Story 1, FR-001, SC-001)

```powershell
npm run dev
```

**Atteso:**
- il container `db` diventa sano;
- backend in ascolto su `http://localhost:5080`;
- frontend su `http://localhost:5173`;
- nessun altro passo manuale.

## Scenario 2: controllo di stato (FR-005, FR-006, SC-003)

```powershell
Invoke-RestMethod http://localhost:5080/api/health
```

**Atteso:** `status: healthy`, `checkedAt` in UTC e un componente `database` con stato `healthy`.

Ferma il database e ripeti la chiamata:

```powershell
docker compose stop db
```

```powershell
Invoke-WebRequest http://localhost:5080/api/health -SkipHttpErrorCheck
```

**Atteso:** HTTP 503 entro circa 3 s, `status: unhealthy`, `database` con stato `unhealthy`; il backend continua a rispondere. Poi riavvia il database:

```powershell
docker compose start db
```

## Scenario 3: errori uniformi e contratto (FR-007, FR-008)

- `http://localhost:5080/api/does-not-exist` → 404 con `Content-Type: application/problem+json`.
- `http://localhost:5080/openapi/v1.json` → documento OpenAPI coerente con [contracts/openapi.yaml](./contracts/openapi.yaml).
- `http://localhost:5080/scalar` → interfaccia interattiva (solo in Development).

## Scenario 4: pagina iniziale (User Story 2, FR-010…FR-013, SC-002, SC-004)

1. Apri `http://localhost:5173`. **Atteso:** "Valanghe", il disclaimer e "Servizio operativo" entro 3 s.
2. Ferma il database (`docker compose stop db`) e ricarica. **Atteso:** "Servizio con problemi" e "Database non raggiungibile".
3. Ferma il backend (Ctrl+C sul processo `api` di `npm run dev`, oppure avvia solo il frontend) e ricarica. **Atteso:** "Servizio non disponibile al momento" entro 10 s.
4. DevTools → viewport 360 px: nessuno scorrimento orizzontale. Naviga con Tab: focus visibile.

Testi e ruoli attesi: [contracts/ui-home.md](./contracts/ui-home.md).

## Scenario 5: tutti i test con un comando (User Story 3, FR-014, SC-005)

```powershell
npm test
```

**Atteso:**
- vengono eseguiti i test backend (unità, integrazione su PostgreSQL effimero, architettura), i test unitari frontend e i test end-to-end;
- esito verde in meno di 5 minuti (escluso il primo download delle immagini e dei browser);
- se un test fallisce, il comando termina con codice ≠ 0.

## Scenario 6: violazione dell'architettura (FR-015, SC-006)

**Verifica automatica:** `Valanghe.ArchitectureTests` contiene i test di guardia `Infrastructure_DoesNotDependOnApi` e `Controllers_DoNotDependOnInfrastructure`, eseguiti da `npm test`. Le regole di Domain e Application sono rinviate alla prima feature che aggiunge tipi a quei layer (decisione dell'utente del 2026-12-22, vedi FR-015).

**Verifica manuale facoltativa**, solo per una persona, non per l'agente: Probity bloccherebbe la scrittura di codice di produzione senza test.

1. Aggiungi temporaneamente in `HealthController` un campo di un tipo di `Valanghe.Infrastructure` (per esempio `DatabaseHealthCheck`).
2. Esegui `npm test`. **Atteso:** la suite fallisce e il messaggio indica la regola violata, con il motivo dato da `Because(...)`.
3. Annulla la modifica (`git restore`, `git clean` sui file aggiunti) e verifica che la suite torni verde.

## Scenario 7: prestazioni (SC-008)

1. Esegui la build di produzione del frontend e servila in locale:

   ```powershell
   npm --prefix frontend run build
   ```

   ```powershell
   npm --prefix frontend run preview
   ```

2. Apri l'indirizzo di anteprima, lancia Lighthouse (DevTools, modalità Mobile) e verifica:
   - LCP ≤ 2,5 s;
   - CLS ≤ 0,1;
   - Total Blocking Time ≤ 200 ms, come indicatore di INP ≤ 200 ms. Lighthouse non misura INP in laboratorio.

## Scenario 8: porta occupata (edge case "risorse locali occupate")

1. Con l'ambiente fermo, occupa la porta del frontend con un altro processo, per esempio in un secondo terminale:

   ```powershell
   npx --prefix frontend vite --port 5173 --strictPort
   ```

2. In un altro terminale esegui `npm run dev`. **Atteso:** il processo `web` termina con un errore che nomina la porta 5173 già in uso (Vite con `strictPort`), invece di partire su un'altra porta. `concurrently` mostra quale processo è fallito. Se la porta è occupata da un altro Vite dello stesso progetto, come nel comando sopra, Vite 8 si ferma prima con l'errore `vite:command-lock`, che cita `http://localhost:5173/`: l'esito è lo stesso.
3. Ripeti occupando la porta del database con un altro container sulla 5433, oppure imposta `VALANGHE_DB_PORT` sulla porta di un altro container. **Atteso:** `docker compose up` fallisce con un errore di porta già allocata e il backend non viene avviato. Su Windows, se la porta è occupata da un processo nativo (per esempio un PostgreSQL installato come servizio), Docker non segnala errori: `GET /api/health` risponde 503 perché il backend si collega al Postgres locale. Per questo il default è 5433 (research R10).
4. Libera le porte e verifica che `npm run dev` torni a funzionare.

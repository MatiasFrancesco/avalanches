# Quickstart: verifica della feature 003 ("Costruisci il tuo percorso")

Guida per verificare la feature da capo a fondo. Dettagli in [contracts/](./contracts/) e [data-model.md](./data-model.md). I comandi sono per PowerShell, dalla radice del repository.

## Prerequisiti

- Quelli del [README](../../README.md).
- Per gli scenari 3 e 4, una **chiave Geoapify** gratuita, creata dall'utente su geoapify.com. Si salva fuori dal repository, da un proprio terminale:

```powershell
dotnet user-secrets set "Sources:Geoapify:ApiKey" "<la-tua-chiave>" --project backend/src/Valanghe.Api
```

I test automatici non usano né la chiave né la rete.

## Scenario 1 — Tutti i test

```powershell
npm test
```

**Atteso:** exit code 0.

## Scenario 2 — Struttura della pagina (US1, SC-001, SC-005)

1. `npm run dev`, poi apri http://localhost:5173 a 1280 × 800 px.
2. Confronta la pagina con il wireframe della [spec](./spec.md).
3. Aggiungi due punti sulla mappa e scorri il pannello.
4. Ripeti a 768 px e a 360 px di larghezza.

**Atteso:** all'apertura si vedono tutti gli elementi di SC-001. I punti compaiono tra le tappe. Scorrendo il pannello, mappa e "Salva" restano fermi. A 360 px c'è una sola colonna, senza scorrimento orizzontale. Ogni contenuto e comando del [contratto 002](../002-route-avalanche-risk/contracts/ui-route-planner.md) è presente: si spunta riga per riga.

## Scenario 3 — Qualità della ricerca (SC-003, SC-004)

Va eseguito **all'inizio** della User Story 2, prima di costruire l'interfaccia (research R4). Cerca ogni nome con `GET /api/places?text=…`:

| Paesi | Passi | Rifugi |
|---|---|---|
| Santa Cristina Valgardena | Passo Gardena | Rifugio Puez |
| Solda | Passo Giovo | Rifugio Tuckett |
| Obergurgl | Passo Rolle | Franz-Senn-Hütte |
| Sankt Anton am Arlberg | Kühtaisattel | Rifugio Roda di Vael |
| Corvara in Badia | Timmelsjoch | Rifugio Mandrone |
| Ortisei | Passo Sella | Rifugio Boè |
| Madonna di Campiglio | Passo Pordoi | Rifugio Città di Milano |

**Atteso:** per almeno **19 località su 21** (9 su 10) il luogo giusto, entro 2,5 km, è tra i 5 risultati. La risposta arriva entro 1,7 s, che con i 300 ms di attesa dopo l'ultima battuta fa 2 s. Sotto soglia ci si ferma e si decide con l'utente.

## Scenario 4 — Tappe con nome e coordinate (US2, SC-002)

1. Scrivi "Ortisei" nella prima tappa e scegli il risultato.
2. "Aggiungi tappa", scrivi `46.61, 11.70` e premi `Invio`.
3. Trascina sulla mappa la prima tappa.
4. Scrivi `95, 11` in una tappa e conferma.

**Atteso:** entro 1 minuto, senza toccare la mappa nei passi 1–2, la valutazione è pronta. Dopo il passo 3 il campo mostra le coordinate. Al passo 4 compare il messaggio e il percorso non cambia.

## Scenario 5 — Senza chiave (FR-015)

Rimuovi la chiave e riavvia:

```powershell
dotnet user-secrets remove "Sources:Geoapify:ApiKey" --project backend/src/Valanghe.Api
```

**Atteso:** cercando un nome compare "La ricerca dei luoghi non è disponibile…". Coordinate, mappa e valutazione funzionano.

## Scenario 6 — Salvare e riaprire (US3, SC-008)

1. Salva un percorso di tre tappe, chiudi il browser, riaprilo e riapri il percorso.
2. Modificalo e salva senza cambiare nome.
3. Modificalo ancora e apri un altro percorso salvato.
4. Elimina un percorso.
5. Negli strumenti del browser rovina il contenuto di una voce `valanghe.saved-route.v1.*` e riapri l'elenco.

**Atteso:** stesse tappe, posizioni e ordine; valutazione ricalcolata con la data scelta ora. Nessun doppione al passo 2; conferma ai passi 3 e 4. Al passo 5 la voce è segnalata e le altre restano utilizzabili.

## Scenario 7 — Accessibilità (SC-006)

Con la sola tastiera: aggiungi due tappe, leggi la valutazione, salva, riapri, elimina.

**Atteso:** focus sempre visibile, mai perso alla chiusura delle finestre. Nessuna violazione axe (coperto dai test end-to-end), anche con risultati e finestre aperti.

## Scenario 8 — Prestazioni (SC-007)

Sulla build di produzione, con lo stesso metodo della feature 002 (T138, scenario 8), prima di installare HeroUI e poi alla fine di ogni storia.

**Atteso:** CLS ≤ 0,1, INP ≤ 200 ms; LCP ≤ 2,5 s a 9 Mbps e ≤ 3,2 s sulla 4G lenta. Annota anche il peso del JavaScript iniziale.

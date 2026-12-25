# Research: Nuova struttura della pagina "Costruisci il tuo percorso" (003-path-builder-layout)

**Data:** 2026-12-25 · **Spec:** [spec.md](./spec.md) · **Piano:** [plan.md](./plan.md)

Documentazione di HeroUI letta con l'MCP `heroui-react` (v3.2.9), condizioni dei servizi di ricerca lette dalle pagine ufficiali, prove fatte su località reali: tutto il 2026-12-25.

---

## R1. Libreria di componenti: HeroUI v3

- **Decisione:** `@heroui/react` e `@heroui/styles` 3.2.x (scelta dall'utente), con Tailwind CSS 4 tramite `@tailwindcss/vite`. Peer dependency dichiarate in `package.json`: `react-aria-components`, `react-aria`, `@internationalized/date`.
- **Compatibilità verificata:** HeroUI chiede React ≥ 19 e Tailwind ≥ 4; il progetto ha React 19.3. `@tailwindcss/vite` 4.3 accetta Vite 8.
- **Uso:**
  - un solo foglio `src/app/styles.css`, che importa prima `tailwindcss` e poi `@heroui/styles` (l'ordine conta);
  - nessun provider di HeroUI: in v3 non esiste. Serve invece `I18nProvider` di `react-aria-components` con `locale="it-IT"`, altrimenti i testi interni per gli screen reader seguono la lingua del browser;
  - layout con le utility di Tailwind; resta il CSS dedicato solo per la mappa.

| Elemento della pagina | Componente HeroUI |
|---|---|
| Tappa | `ComboBox` + `Input` + `ListBox` + `FieldError` |
| Comandi | `Button` |
| Separatori della legenda | `Separator` |
| Data dell'uscita | `RadioGroup` / `Radio` |
| Messaggi importanti | `Alert` |
| Nome del percorso | `Modal` + `TextField` |
| Percorsi salvati | `Modal` |
| Conferme | `Modal.Dialog` con `role="alertdialog"`, al posto del contenuto della finestra già aperta (in origine `AlertDialog`) |
| Titoli, testi, link | `Typography`, `Link` |

- **Alternative scartate:** HeroUI v2 (richiede un provider, non è documentata dall'MCP); componenti di HeroUI Pro (a pagamento).

## R2. Tema e contrasto

- **Decisione:** solo tema chiaro (`<html class="light" data-theme="light">`), con i token predefiniti di HeroUI tranne due correzioni in `styles.css`:
  - `--accent`: luminosità da 0,6204 a **0,52** (stessa tinta);
  - `--danger`: più scuro, fino a un contrasto ≥ 4,5:1 con il suo testo.
- **Motivazione:** i valori predefiniti non rispettano WCAG AA per il testo dei pulsanti (contrasti calcolati dai token):

| Coppia | Contrasto | AA (4,5:1) |
|---|---|---|
| testo su `--accent` predefinito | 3,59 | no |
| testo su `--accent` con L = 0,52 | 5,37 | sì |
| testo su `--danger` predefinito | 3,48 | no |
| `--muted` su bianco | 4,83 | sì, con poco margine |

- I colori dei livelli di attenzione (`levelStyles.ts`) non cambiano: sono verificati sulla mappa e non sono decorazione.
- **Alternative scartate:** tema scuro (la mappa resta chiara e raddoppierebbe le verifiche; nessun requisito lo chiede); opzione `data-vibrant-palette` (la documentazione stessa avverte che può non rispettare WCAG).

## R3. Struttura della pagina

- **Decisione:** da 768 px in su la pagina occupa l'altezza della finestra (`100dvh`): intestazione, poi griglia `minmax(0, 2fr) minmax(20rem, 1fr)` con mappa e pannello, poi il disclaimer. Il pannello ha una zona che scorre e un piede fisso con "Percorsi salvati" e "Salva". Sotto i 768 px tutto scorre in una colonna: mappa, poi pannello, con "Salva" in fondo.
- **Motivazione:** a 768 px il pannello ha 320 px e la mappa resta più larga (FR-001). L'ordine del DOM è mappa → pannello, uguale a quello visivo (US1, scenario 5).
- **CLS:** data e bollettino arrivano dopo il caricamento ma ora stanno sotto la legenda, quindi non spingono più la mappa. L'altezza riservata di oggi (19rem) non serve per la mappa; il test di CLS resta e decide.
- **Convivenza tra Leaflet e HeroUI:**
  - il mirino e i pannelli di Leaflet usano `z-index` fino a 1000, i popover di HeroUI molto meno: `.route-map` MUST avere `isolation: isolate`, altrimenti la mappa copre i risultati della ricerca e le finestre;
  - il reset di Tailwind sta in un `@layer`, il CSS di Leaflet no: vince Leaflet, e le tile non si deformano.
- **Titoli:** "Costruisci il tuo percorso" è il titolo di livello 2 del pannello; le sezioni della feature 002 scendono di un livello. Nomi e ruoli delle regioni non cambiano.

## R4. Ricerca dei luoghi: Geoapify

- **Decisione (dell'utente, 2026-12-25):** Geoapify Address Autocomplete, chiamato dal **nostro backend**:
  `GET https://api.geoapify.com/v1/geocode/autocomplete?text=…&lang=it&limit=5&format=json&bias=rect:10.0,45.6,13.0,47.8&apiKey=…`
  - `bias` e non `filter`: i luoghi nell'area dei bollettini hanno la precedenza, ma gli altri restano trovabili (spec, Edge Cases). Le coordinate del rettangolo sono in ordine longitudine, latitudine.
  - `format=json` è necessario: il predefinito è GeoJSON.
- **Perché dal backend:** la chiave non arriva al browser; l'IP dell'utente non arriva al servizio (FR-016); il servizio si cambia senza toccare il frontend.
- **Condizioni lette:** 3.000 crediti al giorno e 5 richieste al secondo gratis (1 ricerca = 1 credito); attribuzione obbligatoria a OpenStreetMap e a Geoapify.
- **Confronto:**

| Servizio | Esito |
|---|---|
| Photon pubblico | Copre indirizzi e rifugi, ma il README ammette solo ricerche "very occasional". Nelle prove, 15 ricerche hanno risposto in 80–540 ms; poi, dopo una prova con 4 flussi paralleli, il server ha smesso di rispondere. Tra i primi risultati mancavano Solda e il Rifugio Puez. `lang=it` è rifiutato con 400 |
| Open-Meteo | Gratis per uso non commerciale, ma gli indirizzi non sono documentati (FR-009). Su 12 località, 6 trovate: i paesi sì, rifugi e passi quasi mai |
| Google Places API | Condizioni SEE lette il 2026-12-25: salvo latitudine, longitudine e `place_id`, i contenuti non si possono usare insieme a una mappa, nemmeno accanto. Le coordinate si conservano al massimo 30 giorni; per nomi e indirizzi non risulta un permesso di conservazione. In contrasto con tappe accanto alla mappa (FR-013) e percorsi salvati (SC-008). Qualità non provata |
| Nominatim | La policy vieta il completamento automatico |
| Photon in proprio | Serve ospitare un indice di grandi dimensioni: sproporzionato per una demo |

- **Da verificare con la chiave (primo task della US2):**
  1. **SC-003:** l'elenco di prova del [quickstart](./quickstart.md) contiene rifugi e passi; la documentazione non conferma che il servizio li trovi. Se il risultato è sotto 9 su 10, ci si ferma e si torna dall'utente.
  2. I codici di errore (chiave non valida, quota esaurita), che la documentazione non descrive. Ogni risposta non riuscita diventa comunque "ricerca non disponibile".
  3. ~~Le condizioni sulla **conservazione** dei risultati.~~ **Verificate il 2026-12-25 (T066):** nome e posizione si possono salvare, quindi `SavedRoute.waypoints` non cambia.
     - Le [condizioni d'uso](https://www.geoapify.com/terms-and-conditions/) (versione 5) non parlano di conservazione. Le FAQ della [Geocoding API](https://www.geoapify.com/geocoding-api/) dicono che conservare i risultati non è limitato, purché l'attribuzione alla fonte resti con il dato o sia visibile quando lo si riusa. La pagina dell'autocompletamento non è stata letta: si assume che valga lo stesso.
     - **Conseguenza per la US3:** l'attribuzione a Geoapify e OpenStreetMap MUST essere visibile anche quando si riapre un percorso salvato, non solo durante una ricerca.
     - Il piano gratuito ammette l'uso in produzione entro i limiti, con un link visibile a Geoapify.
- **Nessuna cache dei risultati:** la quota basta per una demo e le condizioni non la confermano (YAGNI).

## R5. Chiave API

- **Decisione:** impostazione `Sources:Geoapify:ApiKey`, vuota in `appsettings.json`. In sviluppo si imposta con i **user secrets** di .NET (`UserSecretsId` nel progetto Api), fuori dal repository; altrove con la variabile `Sources__Geoapify__ApiKey`.
- **Senza chiave l'app funziona:** la ricerca risponde "non disponibile"; coordinate e mappa restano usabili. Chi clona il repository non ha bisogno di un account.
- **Log:** la chiave viaggia nell'URL. `HttpClientFactory` nasconde la query string nei log da .NET 9; un test MUST verificare che la chiave non compaia nei log.
- **Alternative scartate:** `.env` (oggi lo legge solo Docker Compose, non il backend); chiave nel frontend (sarebbe pubblica).

## R6. Dove sta la ricerca nel backend

- **Decisione:** nel bounded context **Routes**, perché serve solo a posizionare le tappe:
  - Domain: `PlaceQuery` (testo valido per una ricerca) e `Place`;
  - Application: porta `IPlaceFinder` e `PlaceSearchService`;
  - Infrastructure: `Sources/Geoapify`, anti-corruption layer;
  - Api: `PlacesController`, `GET /api/places?text=…`.
- **Errori:** testo troppo corto o lungo → 400; servizio non raggiungibile, quota o chiave mancante → 503. Entrambi ProblemDetails con `errorCode`, come nella feature 002.
- **Alternativa scartata:** un quarto bounded context "Places": nessuna regola propria che lo giustifichi.

## R7. Campo della tappa

- **Decisione:** `ComboBox` con `allowsCustomValue` e `menuTrigger="manual"`; i risultati li sceglie il servizio, senza filtro locale.
  - L'elenco si apre da codice quando arrivano i luoghi. Il piano prevedeva `menuTrigger="input"` e `allowsEmptyCollection`, ma un elenco aperto nasconde il resto della pagina alle tecnologie assistive: aprendolo solo con dei risultati, i messaggi restano leggibili.
  - La ricerca parte da 3 caratteri, 300 ms dopo l'ultima battuta. Una nuova battuta annulla la richiesta precedente con `AbortController`: è lo stesso schema di `useRouteAssessment`, senza aggiungere `@react-stately/data`.
  - Un testo che è una coppia di coordinate non genera richieste.
- **Formati delle coordinate** (latitudine, longitudine):

| Testo | Esito |
|---|---|
| `46.61, 11.35` · `46.61 11.35` · `46.61;11.35` · `46.61,11.35` | valido |
| `46,61 11,35` · `46,61; 11,35` | valido (virgola decimale) |
| `46, 11` | valido (gradi interi) |
| `46,11` | ambiguo: non è trattato come coordinate |
| `95, 11` | fuori intervallo: messaggio dedicato |

- **Conferma senza scelta:** `Invio` con risultati aperti ma nessuno selezionato non sceglie al posto dell'utente: chiede di selezionarne uno.
- **Abbandono del campo:** un testo non confermato viene sostituito dall'ultima etichetta valida, così pannello e mappa non si contraddicono (FR-013).

## R8. Percorsi salvati sul dispositivo

- **Decisione:** `localStorage`, dietro un tipo `SavedRouteStore` iniettato in `App` come le API. **Una voce per percorso**, con chiave `valanghe.saved-route.v1.<nome normalizzato>`.
- **Motivazione:** pochi percorsi da pochi KB, letti in modo sincrono. Con una voce per percorso:
  - il nome è l'identità, quindi non esistono doppioni (US3, scenario 4);
  - una voce rovinata non rende illeggibili le altre (spec, Edge Cases);
  - due schede aperte non si sovrascrivono a vicenda l'intero elenco.
- **Alternative scartate:** IndexedDB (asincrono e più complesso, senza vantaggi a questa scala); un'unica voce con tutti i percorsi (per i motivi sopra).

## R9. Stato del percorso

- **Decisione:** `routeDraftReducer` passa da un elenco di punti a un elenco di **tappe** (`Waypoint`), anche vuote. I punti da valutare si derivano dalle tappe con posizione.
- **Conseguenza da non perdere:** oggi `useRouteAssessment` ricalcola a ogni nuovo oggetto `draft`. Aggiungere una tappa vuota o cambiare un'etichetta non cambia il percorso, quindi MUST NOT far ripartire la valutazione: l'hook confronterà data e coordinate, non l'identità dell'oggetto.
- **Vista della mappa:** `RouteMap` riceve i punti da mostrare e usa `fitBounds` con uno zoom massimo. Vale per una tappa appena posizionata (FR-014) e per un percorso riaperto.

## R10. Prestazioni

- **Rischio:** HeroUI e React Aria si aggiungono al codice iniziale, mentre l'elemento LCP è una tile che parte solo dopo la pagina e poi la mappa. Sulla 4G lenta LCP è già 3,2 s e non deve peggiorare (SC-007).
- **Decisione:**
  1. misurare la base prima di installare HeroUI: LCP, CLS, INP e peso del JavaScript iniziale;
  2. caricare in differita le finestre di salvataggio e dei percorsi salvati;
  3. avviare il caricamento della mappa insieme alla pagina, invece che dopo il primo disegno, e aprire prima la connessione alle tile (`preconnect`). Sono le prime idee già annotate in "Da fare";
  4. rimisurare alla fine di ogni storia. Se LCP supera 3,7 s non si chiude la storia (limite iniziale 3,2 s, alzato dall'utente dopo la User Story 1).
  5. precaricare il tile centrale (`preload`, aggiunto in T082): è l'elemento LCP e altrimenti divide la banda con gli altri cinque. L'indirizzo si calcola in build da centro e zoom iniziali.
- **Esito misurato:** con la 4G lenta LCP 2,6 s (4,1 s senza il punto 5).

## R11. Test

- **Componenti:** Vitest con jsdom. Le query per ruolo e nome accessibile restano valide, perché React Aria produce ruoli ARIA standard.
- **End-to-end:** Playwright intercetta anche `/api/places`; nessun test usa la rete o la chiave.
- **Contrasto e layout** si verificano solo nel browser (axe e misure in Playwright): jsdom non calcola il CSS.

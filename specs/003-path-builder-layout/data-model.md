# Data Model: Nuova struttura della pagina "Costruisci il tuo percorso" (003-path-builder-layout)

**Data:** 2026-12-25 · **Spec:** [spec.md](./spec.md) · **Ricerca:** [research.md](./research.md)

Fonte canonica dei vincoli sui campi introdotti da questa feature. I tipi della feature 002 restano validi e non cambiano. Nessuna nuova tabella: il database non è toccato.

---

## Backend: contesto Routes

### PlaceQuery (value object, Domain)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Text` | string | spazi esterni rimossi; da 3 a 200 caratteri; altrimenti non costruibile |

Un testo non valido lancia `PlaceQueryValidationException`, con `ErrorCode` `place-query-too-short` o `place-query-too-long`.

### Place (value object, Domain)

| Campo | Tipo | Vincoli |
|---|---|---|
| `Name` | string | obbligatorio, non vuoto |
| `Detail` | string | ciò che lo distingue dagli omonimi (comune, provincia, paese); può essere vuoto |
| `Position` | `GeoPoint` | obbligatorio |

### IPlaceFinder (porta, Application)

- `FindAsync(PlaceQuery, CancellationToken)` → elenco ordinato di `Place`, al massimo 5, anche vuoto.
- Se il servizio non è utilizzabile lancia `PlaceSearchUnavailableException`. "Nessun risultato" e "servizio non disponibile" restano sempre distinti (FR-015).

### Traduzione da Geoapify (Infrastructure)

| Geoapify | Place |
|---|---|
| `name`, se manca `address_line1` | `Name` |
| `address_line2` | `Detail` |
| `lat`, `lon` | `Position` |

- Un risultato senza nome né `address_line1`, o con coordinate non valide, si scarta.
- Diventano `PlaceSearchUnavailableException`: chiave assente, errore di rete, timeout, stato HTTP non riuscito, JSON non valido.

---

## Frontend: percorso in costruzione

### Waypoint

| Campo | Tipo | Vincoli |
|---|---|---|
| `id` | number | unico tra le tappe presenti; una tappa nuova non riusa mai l'id di una presente o appena sostituita; identifica la tappa quando l'ordine cambia |
| `position` | `GeoPoint \| null` | `null` = tappa vuota |
| `placeName` | `string \| null` | nome del luogo scelto; sempre `null` se `position` è `null` o viene dalla mappa o da coordinate |

**Etichetta** (derivata): `placeName`, altrimenti le coordinate con 5 decimali, altrimenti vuota.

### RouteDraft

| Campo | Tipo | Vincoli |
|---|---|---|
| `outingDate` | string | come nella feature 002 |
| `waypoints` | `Waypoint[]` | almeno 1; all'apertura una tappa vuota (FR-008) |

**Punti del percorso** (derivati): le posizioni delle tappe non vuote, in ordine. Sono gli unici dati inviati alla valutazione.

### Transizioni

| Azione | Origine | Effetto |
|---|---|---|
| `addPoint(point)` | mappa | riempie la prima tappa vuota; se non c'è, aggiunge una tappa in fondo |
| `addWaypoint` | "Aggiungi tappa" | aggiunge una tappa vuota in fondo; se l'ultima è già vuota non cambia nulla e il focus va su quella |
| `placeWaypoint(id, position, placeName)` | campo | imposta posizione e nome |
| `moveWaypoint(id, position)` | mappa | imposta la posizione e azzera `placeName` |
| `removeWaypoint(id)` | pannello | rimuove la tappa; se era l'unica resta una tappa vuota |
| `undoLastPoint` | comando | rimuove l'ultima tappa con posizione; resta sempre almeno una tappa |
| `clear` | comando | torna a una sola tappa vuota |
| `openRoute(route)` | percorsi salvati | sostituisce le tappe; `outingDate` non cambia (FR-018) |
| `setDate(date)` | data | come nella feature 002 |

La valutazione riparte solo se cambiano `outingDate` o le coordinate dei punti del percorso (research R9).

### WaypointText (interpretazione del testo di un campo)

| Esito | Quando |
|---|---|
| `coordinates(GeoPoint)` | due numeri in uno dei formati di research R7, dentro ±90 e ±180 |
| `outOfRange` | due numeri nel formato giusto, ma fuori intervallo |
| `placeText(string)` | ogni altro testo di almeno 3 caratteri |
| `tooShort` | meno di 3 caratteri |

---

## Frontend: percorsi salvati

### SavedRoute

| Campo | Tipo | Vincoli |
|---|---|---|
| `name` | string | spazi esterni rimossi; 1–80 caratteri; unico senza distinguere maiuscole e minuscole |
| `savedAt` | string | istante ISO 8601 dell'ultimo salvataggio |
| `waypoints` | `{ position, placeName }[]` | almeno 2, tutte con posizione valida |

- Non contiene data dell'uscita, bollettino o valutazione (FR-018).
- Le coordinate si conservano senza arrotondarle (SC-008).
- **Nome proposto:** "{etichetta della prima tappa} – {etichetta dell'ultima}", accorciato a 80 caratteri.

### SavedRouteStore (interfaccia verso `localStorage`)

| Operazione | Esito |
|---|---|
| `list()` | percorsi leggibili, dal più recente, e chiavi delle voci illeggibili |
| `save(route)` | `saved` oppure `failed` (spazio esaurito o memoria non disponibile) |
| `remove(key)` | elimina una voce, anche illeggibile |

- Chiave: `valanghe.saved-route.v1.<nome normalizzato>`, dove il nome normalizzato è senza spazi esterni e in minuscolo.
- Ogni voce letta si valida: JSON non valido o campi fuori vincolo → voce illeggibile, mai eliminata in automatico.
- Se la memoria del dispositivo non è accessibile, `list()` lo segnala: non equivale a un elenco vuoto.

### Modifiche non salvate

Si ricorda l'ultima versione salvata o riaperta. Ci sono **modifiche non salvate** quando il percorso ha almeno una tappa con posizione e le sue tappe (posizioni ed etichette) differiscono da quella versione.

Il **percorso aperto** è quello salvato o riaperto per ultimo. "Cancella percorso" e l'eliminazione del percorso aperto lo scollegano: da lì il percorso in costruzione è nuovo, e salvarlo con un nome già usato chiede conferma.

| Situazione | Conferma (FR-020) |
|---|---|
| si salva con il nome di una voce illeggibile | sì |
| si apre un percorso con modifiche non salvate | sì |
| si salva con il nome del percorso aperto | no: si aggiorna |
| si salva con il nome di un altro percorso salvato | sì |
| si elimina un percorso salvato | sì |

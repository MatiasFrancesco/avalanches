# Contratto UI: pianificazione del percorso

Contratto osservabile della pagina principale (`/`) dopo la feature 002. Su questo contratto si basano i test di componente e i test end-to-end. I testi sono in italiano (`<html lang="it">`).

La pagina iniziale della feature 001 diventa il pianificatore. Restano intestazione, stato del servizio e disclaimer (contratto [ui-home](../../001-project-skeleton/contracts/ui-home.md)). Non serve un router.

## Struttura e ruoli

| Elemento | Ruolo / elemento | Contenuto |
|---|---|---|
| Intestazione | `banner`, titolo di livello 1 | "Valanghe" |
| Stato del servizio | `role="status"` | come nella feature 001 |
| Scelta della data | `radiogroup` con nome accessibile "Data dell'uscita" | due `radio`: "Oggi, {gg mese}" e "Domani, {gg mese}" (FR-005) |
| Info bollettino | regione con titolo di livello 2 "Bollettino" | vedi "Fonte e validità" |
| Mappa | `region` con nome accessibile "Mappa del percorso", focalizzabile | mappa topografica, mirino centrale, percorso, tratti classificati |
| Comandi del percorso | gruppo di pulsanti | "Aggiungi punto al centro" (anche `Invio` sulla mappa), "Annulla ultimo punto", "Cancella percorso" |
| Elenco dei punti | `list` con nome accessibile "Punti del percorso" | per ogni punto: "Punto {n}: {lat}, {lon}" con pulsanti "Sposta al centro della mappa" e "Rimuovi" |
| Esito della valutazione | regione con titolo di livello 2 "Valutazione del percorso", `aria-live="polite"` sul messaggio di stato | riepilogo, legenda, tratti segnalati |
| Attrezzatura | regione con titolo di livello 2 "Attrezzatura" | vedi sotto |
| Disclaimer e limiti | testo sempre visibile vicino alla valutazione | vedi sotto |
| Attribuzioni | testo nella mappa e sotto la valutazione | vedi sotto |

## Data dell'uscita (FR-005)

- All'apertura è selezionata la `proposedDate` di `GET /api/outing-dates`.
- Una data senza bollettino resta selezionabile; accanto compare "Bollettino non ancora disponibile".
- Cambiare data ricalcola la valutazione (FR-015).

## Disegno del percorso (FR-006, FR-007, FR-009)

- **Puntatore e tocco:** un clic o un tocco sulla mappa aggiunge un punto in coda. I marcatori dei punti si trascinano.
- **Tastiera:** la mappa riceve il focus con `Tab`; le frecce la spostano, `+` e `-` cambiano lo zoom, `Invio` aggiunge un punto sotto il mirino. "Sposta al centro della mappa" porta un punto sotto il mirino. Quando si rimuove l'ultimo punto dell'elenco, il focus passa ad "Aggiungi punto al centro", perché il pulsante premuto non esiste più.
- **Zoom:** la mappa non supera il livello 17, l'ultimo con tile OpenTopoMap.
- **Valutazione automatica:** parte quando il percorso ha almeno 2 punti, e si ripete 500 ms dopo l'ultima modifica (raggruppa le modifiche ravvicinate).
- **Messaggi di stato** (regione `aria-live`):

| Situazione | Testo |
|---|---|
| meno di 2 punti | "Aggiungi almeno due punti per valutare il percorso." |
| valutazione in corso | "Valutazione del percorso in corso…" |
| `route-too-long` | "Il percorso supera i 30 km. Accorcialo per valutarlo." |
| errore di rete o 5xx | "Non è stato possibile valutare il percorso. Riprova più tardi." |
| valutazione pronta | "Valutazione pronta: {c} tratti critici, {v} da valutare." |

## Livelli di attenzione sulla mappa e in legenda (FR-017, FR-021)

| Livello | Etichetta | Resa sulla mappa (mai solo colore) |
|---|---|---|
| `critical` | "Critico" | linea spessa continua, rossa scura |
| `toEvaluate` | "Da valutare" | linea media a trattini lunghi, arancione |
| `noMatch` | "Nessuna corrispondenza" | linea sottile continua, blu |
| `dataUnavailable` | "Dati non disponibili" | linea sottile a puntini, grigia |

- La legenda mostra un campione di ogni linea con la sua etichetta.
- I colori hanno contrasto ≥ 3:1 con lo sfondo della mappa.
- Il grado di pericolo si mostra sempre come "{numero} – {etichetta}", es. "3 – marcato".

## Riepilogo (FR-019)

"{lunghezza} km · dislivello +{d} m · quota massima {q} m · grado più alto {n} – {etichetta}", seguito dal conteggio dei tratti per livello. Se nessun tratto ha dati, si mostrano solo la lunghezza e il conteggio: un dislivello di 0 m sarebbe falso.

## Tratti segnalati (FR-013, FR-018)

- `list` "Tratti segnalati", con i tratti `critical` e `toEvaluate` nell'ordine di percorrenza. I tratti adiacenti con lo stesso livello e la stessa spiegazione si uniscono in un solo elemento, con la distanza dalla partenza "dal km {a} al km {b}".
- Ogni elemento mostra:
  - livello, distanza dalla partenza e micro-region;
  - terreno: "quota {q} m, pendenza {p}°, esposizione {e}";
  - "Grado a questa quota: {n} – {etichetta}", seguito dalla parte della giornata se `dangerLevelPeriod` non è `allDay` (es. "3 – marcato (nel pomeriggio)");
  - per ogni problema: "{tipo}: esposizioni {elenco}, {fascia di quota}" (es. "Neve ventata: esposizioni N, NE, E, sopra i 2200 m");
  - se `usesTreelineEstimate`: "Il limite del bosco è stimato tra 1800 e 2200 m.";
  - se `dangerVariesDuringDay`: la parte della giornata di ogni elemento ("nel pomeriggio: …");
  - se `isDiffuseHighDanger`: "Con grado {n} il pericolo è diffuso anche dove il bollettino non indica problemi specifici.";
  - se la pendenza è < 30° in un tratto "da valutare": "Il terreno è poco ripido (meno di 30°).";
  - pulsante "Mostra sulla mappa", che centra la mappa sul tratto e lo evidenzia.
- Nessun tratto segnalato: "Nessun tratto del percorso rientra nei problemi valanghivi del bollettino. Questo non significa assenza di pericolo." Il messaggio non compare se nessun tratto ha dati.

## Dati non disponibili (FR-012, Principio V)

Se almeno un tratto è `dataUnavailable`, la lista "Dati non disponibili" mostra una volta sola ogni motivo presente:

| `unavailabilityReason` | Testo |
|---|---|
| `noValidBulletin` | "Bollettino non disponibile per questa data." |
| `regionNotCovered` | "Zona non coperta dalla fonte dei bollettini." |
| `noRating` | "Il bollettino non dà un grado di pericolo per questa zona." |
| `terrainMissing` | "Dati del terreno non disponibili." |

Se nessun tratto è nell'area coperta: "Il percorso è fuori dalla zona coperta (Tirolo, Alto Adige, Trentino)."

## Fonte e validità (FR-020, Principio V)

- "Fonte: {sourceName} (link al bollettino originale) · Licenza {license}".
- "Pubblicato il {data ora locale} · Valido dal {data ora} al {data ora}".
- Un bollettino scaduto (`isExpired`) non si presenta come attuale: "Bollettino scaduto". Un bollettino pubblicato prima dell'inizio della validità non è scaduto e si mostra normalmente.
- Attribuzioni: i servizi valanghe delle micro-regioni attraversate, il terreno ("Dati del terreno: © Mapterhorn e fonti indicate") e la mappa ("Dati: © contributori OpenStreetMap, SRTM | Stile: © OpenTopoMap (CC-BY-SA)").
- La valutazione si presenta come elaborazione dell'app, distinta dal bollettino: "Valutazione automatica di Valanghe basata sul bollettino ufficiale. Non è una pubblicazione del servizio valanghe."

## Attrezzatura (FR-023…FR-026)

- "Obbligatoria": ARTVA, pala, sonda, sempre presenti.
- "Consigliata": ogni oggetto con "per: {problemi}" (es. "Zaino airbag — per: neve ventata, strati deboli persistenti").
- "Consigli": i consigli senza oggetto (es. valanghe di slittamento).
- Nessun problema: "Il percorso non incrocia problemi valanghivi del bollettino: porta comunque il kit obbligatorio. L'assenza di segnalazioni non significa assenza di pericolo."
- Nessun problema e `ignoresUnavailableSegments`: lo stesso testo inizia con "Nei tratti con dati il percorso non incrocia problemi valanghivi del bollettino: …".
- Se `ignoresUnavailableSegments`: "I suggerimenti non tengono conto dei tratti senza dati."

## Disclaimer e limiti (FR-022)

- Il disclaimer della feature 001 resta visibile.
- Accanto alla valutazione: "La valutazione considera solo il terreno su cui passa il percorso, non i pendii sovrastanti da cui una valanga può scendere."

## Requisiti trasversali (Principio VI, SC-008, SC-009)

- Nessuno scorrimento orizzontale a 360 px. Da 768 px in su i pannelli stanno accanto alla mappa; sotto i 768 px vanno sotto la mappa.
- Tutto il flusso (data, disegno, valutazione, elenco, attrezzatura) si completa con la sola tastiera; focus sempre visibile.
- Nessuna violazione axe delle regole WCAG 2.1 A e AA (tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`), di qualunque gravità (SC-008).
- Il codice della mappa si carica dopo il primo disegno della pagina; LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 (lo spazio della mappa è riservato).

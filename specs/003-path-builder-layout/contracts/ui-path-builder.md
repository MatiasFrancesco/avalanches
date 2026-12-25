# Contratto UI: "Costruisci il tuo percorso"

Contratto osservabile della pagina principale (`/`) dopo la feature 003. **Estende** [ui-route-planner](../../002-route-avalanche-risk/contracts/ui-route-planner.md): testi e regole non citati qui restano quelli della feature 002. Dove i due differiscono vale questo documento.

## Struttura

Ordine del DOM, uguale a quello visivo:

| # | Elemento | Ruolo / nome accessibile | Posizione da 768 px in su |
|---|---|---|---|
| 1 | Intestazione | `banner`, titolo di livello 1 "Valanghe", con lo stato del servizio (`status`) | in alto |
| 2 | Mappa | `region` "Mappa del percorso" | a sinistra, circa due terzi |
| 3 | Pannello | `region` "Costruisci il tuo percorso" (titolo di livello 2) | a destra, almeno 320 px |
| 4 | Disclaimer | testo della feature 001 | in basso, sempre visibile |

Contenuto del pannello, nell'ordine:

1. titolo "Costruisci il tuo percorso";
2. `list` "Tappe del percorso";
3. pulsante "Aggiungi tappa", poi il gruppo "Comandi del percorso": "Aggiungi punto al centro", "Annulla ultimo punto", "Cancella percorso";
4. attribuzione della ricerca;
5. separatore, titolo di livello 3 "Legenda" con la legenda, separatore;
6. `radiogroup` "Data dell'uscita";
7. regione "Bollettino";
8. regione "Valutazione del percorso", con limiti e attribuzioni;
9. regione "Attrezzatura", se c'è una valutazione;
10. piede: messaggio di salvataggio, "Percorsi salvati" a sinistra, "Salva" a destra.

- Le regioni 7–9 hanno titoli di livello 3; i titoli al loro interno sono di livello 4.
- **Da 768 px in su:** la pagina è alta quanto la finestra. Scorrono solo i punti 1–9; mappa, piede e disclaimer restano visibili (FR-004).
- **Sotto i 768 px:** una colonna nello stesso ordine, che scorre con la pagina (FR-005). Il piede sta in fondo al pannello.
- La legenda c'è anche senza percorso (FR-006).

## Tappe

Ogni elemento di "Tappe del percorso" contiene:

| Elemento | Nome accessibile |
|---|---|
| campo | `combobox` "Tappa {n}", segnaposto "Indirizzo o coordinate" |
| pulsante | "Sposta la tappa {n} al centro della mappa" |
| pulsante | "Rimuovi la tappa {n}" |

- I marcatori sulla mappa mostrano lo stesso numero della tappa. Le tappe vuote non hanno marcatore, ma contano nella numerazione.
- "Aggiungi tappa" porta il focus sul campo nuovo.
- Dopo "Rimuovi" il focus va al campo della tappa successiva, altrimenti della precedente.
- **Nella User Story 1** il campo è in sola lettura e mostra le coordinate; vuoto, mostra "Posiziona la tappa sulla mappa". Diventa modificabile con la User Story 2.

### Ricerca e coordinate (User Story 2)

- I risultati compaiono in un `listbox`: nome in evidenza, dettaglio sotto. Si scelgono con clic, tocco, o frecce e `Invio`.
- Scelto un luogo, il campo ne mostra il nome e la mappa si sposta sulla tappa (FR-014).
- `Invio` su una coppia di coordinate valida posiziona la tappa, senza chiamare la ricerca. Formati: [research R7](../research.md).
- `Esc` o l'uscita dal campo ripristinano l'ultima etichetta valida.

| Situazione | Testo accanto alla tappa |
|---|---|
| ricerca in corso | "Ricerca in corso…" |
| nessun risultato | "Nessun luogo trovato. Controlla il testo o usa le coordinate." |
| `Invio` senza scegliere un risultato | "Scegli un luogo dall'elenco." |
| `Invio` con meno di 3 caratteri | "Scrivi almeno 3 caratteri." |
| coordinate fuori intervallo | "Coordinate non valide: la latitudine va da -90 a 90, la longitudine da -180 a 180." |
| ricerca non disponibile | "La ricerca dei luoghi non è disponibile. Usa le coordinate o la mappa." |

- In tutti questi casi il percorso non cambia (FR-015). Gli errori sono associati al campo, marcato come non valido.
- **Attribuzione:** "Ricerca: Powered by Geoapify · © contributori OpenStreetMap", con i link ai due siti.

## Salvataggio (User Story 3)

**"Salva"** con meno di due tappe posizionate è disattivato, con accanto "Servono almeno due tappe per salvare."

**Finestra "Salva percorso"** (`dialog`):

- campo "Nome del percorso", con il nome proposto o quello del percorso aperto;
- testo "Il percorso resta solo su questo dispositivo, in questo browser." (FR-021);
- pulsanti "Annulla" e "Salva".

| Esito | Testo |
|---|---|
| riuscito | "Percorso «{nome}» salvato su questo dispositivo." (nel piede, `aria-live="polite"`) |
| nome vuoto | "Scrivi un nome per il percorso." (nella finestra) |
| non riuscito | "Il percorso non è stato salvato: la memoria del dispositivo non è disponibile o è piena." (nella finestra, che resta aperta) |

**Finestra "Percorsi salvati"** (`dialog`): `list` dal più recente. Ogni voce mostra nome, numero di tappe e data del salvataggio, con "Apri {nome}" ed "Elimina {nome}".

| Situazione | Testo |
|---|---|
| elenco vuoto | "Non hai ancora percorsi salvati su questo dispositivo." |
| voce illeggibile | "Un percorso salvato non è più leggibile.", con "Elimina" |
| memoria non accessibile | "I percorsi salvati non sono accessibili in questo browser." |

Aprire un percorso chiude la finestra, inquadra il percorso sulla mappa e lo valuta con la data scelta ora.

**Conferme** (`alertdialog`, mai due finestre aperte insieme; `Esc` equivale ad annullare):

| Azione | Domanda | Pulsanti |
|---|---|---|
| aprire con modifiche non salvate | "Il percorso attuale ha modifiche non salvate. Vuoi sostituirlo?" | "Annulla" · "Sostituisci" |
| nome di un altro percorso, anche illeggibile | "Esiste già un percorso «{nome}». Vuoi sostituirlo?" | "Annulla" · "Sostituisci" |
| eliminare | "Vuoi eliminare «{nome}»? Non si può annullare." | "Annulla" · "Elimina" |

Chiusa una finestra, il focus torna al pulsante che l'ha aperta.

## Requisiti trasversali

- I campi "Tappa {n}" e "Nome del percorso" non accettano più caratteri del massimo in [data-model.md](../data-model.md) (`PlaceQuery.Text`, `SavedRoute.name`): non serve un messaggio.
- A 1280 × 800 px, senza scorrere, si vedono mappa, titolo, prima tappa, "Aggiungi tappa", legenda e "Salva" (SC-001).
- Nessuno scorrimento orizzontale da 360 px; nessuna violazione axe WCAG 2.1 A e AA, anche con risultati o finestre aperti (SC-006).
- I risultati della ricerca e le finestre compaiono sempre sopra la mappa.
- Nessun controllo con lo stile predefinito del browser (FR-007). Fanno eccezione i controlli interni di Leaflet, che hanno lo stile della mappa.
- Prestazioni: SC-007.

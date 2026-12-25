# Feature Specification: Nuova struttura della pagina "Costruisci il tuo percorso"

**Feature Branch**: `003-path-builder-layout`

**Created**: 2026-12-25

**Status**: Draft

**Input**: User description: "lavoriamo al design. Questo è un wireframe della struttura desiderata. Ti invio in seguito la libreria di componenti." (con un wireframe allegato, descritto in "Wireframe di riferimento")

## Wireframe di riferimento

L'utente ha fornito un wireframe a mano della pagina su schermo largo. I testi originali sono riportati tra virgolette.

```text
┌───────────────────────────────────────────────────────────────┐
│                                        "Build your path"      │
│  ┌──────────────────────────────┐      ┌───────────────────┐  │
│  │                              │      │ "Addresso - coord"│  │
│  │                              │      └───────────────────┘  │
│  │                              │      "+ Add waypoint"       │
│  │            "Map"             │      ─────────────────────  │
│  │                              │      "Legend"               │
│  │                              │                             │
│  │                              │      ─────────────────────  │
│  └──────────────────────────────┘                             │
│                                                  ┌────────┐   │
│                                                  │ "Save" │   │
│                                                  └────────┘   │
└───────────────────────────────────────────────────────────────┘
```

Il wireframe fissa:

- la mappa a sinistra, come elemento più grande della pagina (circa due terzi della larghezza);
- un pannello a destra con, dall'alto in basso: titolo, campo "indirizzo o coordinate", comando per aggiungere una tappa, separatore, legenda, separatore, pulsante di salvataggio in basso a destra.

Il wireframe **non** mostra la data dell'uscita, le informazioni sul bollettino, la valutazione del percorso, l'attrezzatura e il disclaimer, che esistono già (feature 002), né la versione per schermi stretti.

## Clarifications

### Session 2026-12-25

- Q: Dove finisce il percorso quando l'utente lo salva? → A: Sul dispositivo dell'utente. Si riapre da un elenco dei percorsi salvati; nessun account e nessuna sincronizzazione tra dispositivi.
- Q: Dove vanno i contenuti che il wireframe non mostra (data dell'uscita, bollettino, valutazione, attrezzatura)? → A: Nel pannello a destra, sotto la legenda. Il pannello scorre; la mappa e "Salva" restano fermi.
- Q: Quale libreria di componenti dà l'aspetto alla pagina (FR-007)? → A: HeroUI, versione 3.
- Q: Quale servizio cerca i luoghi e gli indirizzi? → A: Geoapify, con una chiave gratuita creata dall'utente. Senza chiave la ricerca risulta non disponibile e il resto dell'app funziona.

## Contesto

La feature 002 ha dato all'app il suo comportamento: l'utente disegna un percorso e vede dove incrocia il pericolo valanghe del giorno. La pagina però è nata per funzionare, non per essere bella né guidare l'utente: i contenuti sono in sequenza e senza gerarchia visiva. I punti del percorso si aggiungono solo dalla mappa, quindi chi conosce il nome del luogo di partenza deve prima trovarlo a occhio.

Questa feature dà alla pagina la struttura del wireframe, con la mappa protagonista e un solo pannello che guida la costruzione del percorso. Aggiunge due capacità che il wireframe introduce: indicare le tappe con un indirizzo o con le coordinate, e salvare il percorso.

La valutazione del rischio, i suoi contenuti e le sue regole **non cambiano**.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Costruire il percorso nella nuova struttura della pagina (Priority: P1)

L'utente apre l'app e capisce subito cosa fare: a sinistra vede una grande mappa, a destra un pannello intitolato "Costruisci il tuo percorso" con le tappe, la legenda e le azioni. Aggiunge le tappe sulla mappa, le ritrova nel pannello, e legge la legenda accanto alla mappa che sta guardando. Tutto quello che l'app sapeva già fare resta disponibile.

**Why this priority**: è la richiesta principale ed è la base su cui si appoggiano le altre due storie. Da sola migliora già l'uso dell'app, senza nuove capacità.

**Independent Test**: si apre la pagina su uno schermo largo e la si confronta con il wireframe: posizione e ordine di mappa, titolo, tappe, comando di aggiunta e legenda corrispondono. Si disegna poi un percorso sulla mappa e si verifica che ogni informazione della feature 002 sia ancora raggiungibile.

**Acceptance Scenarios**:

1. **Given** uno schermo largo, **When** l'utente apre la pagina, **Then** vede la mappa a sinistra e a destra il pannello con, nell'ordine, titolo, tappe, comando "Aggiungi tappa", legenda tra due separatori e i contenuti della feature 002. L'azione "Salva" si aggiunge con la User Story 3.
2. **Given** la pagina aperta, **When** l'utente aggiunge un punto sulla mappa, **Then** il punto compare tra le tappe del pannello, nell'ordine di percorrenza.
3. **Given** un percorso valutato, **When** l'utente consulta la pagina, **Then** trova tutti i contenuti della feature 002: data dell'uscita, bollettino con fonte e validità, riepilogo, tratti segnalati, dati non disponibili, attrezzatura, limiti, attribuzioni e disclaimer.
4. **Given** uno schermo stretto (da 360 px), **When** l'utente apre la pagina, **Then** mappa e pannello sono in una sola colonna, senza scorrimento orizzontale e con gli stessi contenuti nello stesso ordine.
5. **Given** la sola tastiera, **When** l'utente costruisce un percorso e ne legge la valutazione, **Then** completa ogni passaggio con il focus sempre visibile e in un ordine coerente con quello visivo.

---

### User Story 2 - Indicare una tappa con indirizzo o coordinate (Priority: P2)

L'utente conosce il luogo di partenza o le sue coordinate. Le scrive nel campo della tappa: se scrive un luogo, sceglie quello giusto tra i risultati proposti; se scrive una coppia di coordinate, la tappa si posiziona subito. La mappa si sposta sulla tappa. Con "Aggiungi tappa" ripete l'operazione per le tappe successive, e può sempre completare o correggere il percorso sulla mappa.

**Why this priority**: elimina il passaggio più scomodo di oggi, cioè trovare a occhio il punto di partenza sulla mappa. Richiede il pannello della User Story 1.

**Independent Test**: si scrive il nome di una località nota, si sceglie il risultato e si verifica che la tappa sia in quella località; si scrive poi una coppia di coordinate nella seconda tappa e si verifica che il percorso venga valutato, senza aver toccato la mappa.

**Acceptance Scenarios**:

1. **Given** una tappa vuota, **When** l'utente scrive il nome di un luogo o un indirizzo, **Then** vede i luoghi corrispondenti, ciascuno con informazioni sufficienti a distinguerlo dagli omonimi, e può sceglierne uno.
2. **Given** i risultati di una ricerca, **When** l'utente ne sceglie uno, **Then** la tappa prende quella posizione, il campo mostra il nome scelto e la mappa mostra la tappa.
3. **Given** una tappa vuota, **When** l'utente scrive "46.61, 11.35" e conferma, **Then** la tappa si posiziona a latitudine 46,61 e longitudine 11,35, senza ricerca di luoghi.
4. **Given** almeno una tappa compilata, **When** l'utente sceglie "Aggiungi tappa", **Then** compare in fondo un nuovo campo vuoto, pronto per la scrittura.
5. **Given** una tappa compilata, **When** l'utente ne scrive una nuova posizione o la sposta sulla mappa, **Then** campo, mappa e valutazione si aggiornano in modo coerente.
6. **Given** un testo che non corrisponde ad alcun luogo o coordinate non valide, **When** l'utente conferma, **Then** legge un messaggio che spiega il problema e il percorso resta com'era.

---

### User Story 3 - Salvare il percorso (Priority: P3)

L'utente ha costruito un percorso e non vuole rifarlo la prossima volta: sceglie "Salva", gli dà un nome e l'app gli conferma il salvataggio sul dispositivo. Quando torna, ritrova il percorso nell'elenco dei percorsi salvati, lo riapre e ne vede la valutazione aggiornata.

**Why this priority**: è utile, ma l'app dà il suo valore anche senza. È una capacità nuova e separabile dalle altre due.

**Independent Test**: si costruisce un percorso di almeno due tappe, lo si salva, si chiude e si riapre l'app, e si verifica che il percorso si possa recuperare con le stesse tappe nello stesso ordine.

**Acceptance Scenarios**:

1. **Given** un percorso con almeno due tappe, **When** l'utente sceglie "Salva", **Then** può confermare o cambiare il nome proposto, il percorso è salvato sul dispositivo, compare nell'elenco dei percorsi salvati e l'app lo conferma con un messaggio.
2. **Given** un percorso con meno di due tappe, **When** l'utente guarda l'azione "Salva", **Then** capisce che non è ancora disponibile e perché.
3. **Given** un percorso salvato in un giorno precedente, **When** l'utente lo riapre dall'elenco, **Then** la valutazione è ricalcolata con il bollettino della data dell'uscita scelta ora, e nessuna valutazione passata è presentata come attuale.
4. **Given** un percorso riaperto e poi modificato, **When** l'utente sceglie "Salva" senza cambiare il nome, **Then** il percorso salvato è aggiornato, senza un doppione nell'elenco.
5. **Given** un percorso in costruzione con modifiche non salvate, **When** l'utente riapre un percorso salvato, **Then** l'app chiede conferma prima di sostituirlo.
6. **Given** un percorso salvato, **When** l'utente lo elimina e conferma, **Then** scompare dall'elenco.

---

### Edge Cases

- **Tappa vuota tra tappe compilate:** non fa parte del percorso; il percorso unisce solo le tappe con una posizione.
- **Punto aggiunto sulla mappa con una tappa vuota nel pannello:** il punto riempie la prima tappa vuota, invece di crearne un'altra.
- **Tappa posizionata dalla mappa:** il campo mostra le sue coordinate, perché il nome del luogo non è noto.
- **Tappa scelta per nome e poi spostata sulla mappa:** il campo passa alle coordinate, perché il nome non corrisponde più alla posizione.
- **Luogo fuori dalla zona coperta dai bollettini:** la tappa è accettata; la valutazione dichiara la zona non coperta, come oggi.
- **Coordinate fuori intervallo** (latitudine oltre ±90°, longitudine oltre ±180°): rifiutate con un messaggio.
- **Ricerca dei luoghi non raggiungibile:** un messaggio lo dice; coordinate e disegno sulla mappa continuano a funzionare.
- **Risposte in ritardo:** se l'utente cambia il testo mentre una ricerca è in corso, i risultati della ricerca precedente non sostituiscono quelli nuovi.
- **Molte tappe:** l'elenco non spinge la mappa fuori dallo schermo e l'azione "Salva" resta raggiungibile.
- **Percorso oltre i 30 km:** vale il limite della feature 002, con lo stesso messaggio.
- **Salvataggio non riuscito** (per esempio spazio esaurito o memoria del dispositivo non disponibile): l'utente legge che il percorso non è stato salvato e non perde le tappe inserite.
- **Nome già usato da un altro percorso salvato:** l'app chiede conferma prima di sostituirlo.
- **Percorso salvato non più leggibile:** l'app lo dice e continua a mostrare gli altri.
- **Nessun percorso salvato:** l'elenco lo dice invece di apparire vuoto.

## Requirements *(mandatory)*

### Functional Requirements

**Struttura della pagina**

- **FR-001**: Su schermo largo la pagina MUST mostrare la mappa a sinistra e un solo pannello a destra, con la mappa più larga del pannello.
- **FR-002**: Il pannello MUST contenere, nell'ordine: il titolo "Costruisci il tuo percorso", le tappe, il comando "Aggiungi tappa", la legenda delimitata da due separatori, i contenuti della feature 002 (FR-003) e l'azione "Salva" in basso a destra.
- **FR-003**: Sotto la legenda il pannello MUST mostrare, nell'ordine: data dell'uscita, bollettino, valutazione del percorso con i suoi limiti e le attribuzioni, attrezzatura. Disclaimer e stato del servizio MUST restare nella pagina. Nessun contenuto o comando della feature 002 MUST andare perso.
- **FR-004**: Su schermo largo i contenuti del pannello MUST scorrere da soli, mentre la mappa e l'azione "Salva" MUST restare visibili.
- **FR-005**: Su schermo stretto la pagina MUST disporre gli stessi contenuti in una sola colonna, con la mappa prima delle tappe, senza scorrimento orizzontale da 360 px in su.
- **FR-006**: La legenda MUST essere presente nel pannello anche prima che esista un percorso, e MUST continuare a distinguere i livelli di attenzione non solo con il colore.
- **FR-007**: L'aspetto visivo (colori, caratteri, spaziature, forme dei controlli) MUST seguire in modo uniforme la libreria di componenti indicata dall'utente; nessun controllo della pagina MUST restare con lo stile predefinito del browser.

**Tappe del percorso**

- **FR-008**: Ogni tappa MUST avere un proprio campo nel pannello, in ordine di percorrenza. All'apertura MUST esserci una tappa vuota.
- **FR-009**: L'utente MUST poter indicare la posizione di una tappa scrivendo un indirizzo o il nome di un luogo e scegliendo tra i risultati proposti.
- **FR-010**: L'utente MUST poter indicare la posizione di una tappa scrivendo latitudine e longitudine in gradi decimali, in quest'ordine.
- **FR-011**: L'utente MUST poter aggiungere una tappa in fondo al percorso con il comando "Aggiungi tappa", e modificare o rimuovere ogni tappa dal pannello.
- **FR-012**: Il disegno sulla mappa MUST restare disponibile con tutti i comandi della feature 002 (aggiungere, spostare, annullare l'ultimo punto, cancellare il percorso), con puntatore, tocco e tastiera.
- **FR-013**: Pannello e mappa MUST mostrare sempre lo stesso percorso: ogni modifica fatta in uno MUST comparire subito nell'altro.
- **FR-014**: Quando una tappa riceve una posizione dal pannello, la mappa MUST mostrarla.
- **FR-015**: Se un testo non corrisponde ad alcun luogo, le coordinate non sono valide o la ricerca non è disponibile, il sistema MUST spiegarlo accanto alla tappa interessata e MUST NOT modificare il percorso.
- **FR-016**: Per cercare un luogo il sistema MUST inviare al servizio di ricerca solo il testo scritto nel campo e MUST mostrare l'attribuzione che il servizio richiede.

**Salvataggio**

- **FR-017**: L'utente MUST poter salvare sul proprio dispositivo, con un nome, un percorso con almeno due tappe con posizione, e MUST ricevere la conferma o il motivo del fallimento. Il sistema MUST proporre un nome ricavato dalla prima e dall'ultima tappa.
- **FR-018**: Il salvataggio MUST riguardare le tappe del percorso e MUST NOT riguardare la valutazione del rischio, che MUST essere ricalcolata a ogni riapertura con il bollettino della data dell'uscita scelta.
- **FR-019**: L'utente MUST poter vedere dal pannello l'elenco dei percorsi salvati, riaprirne uno ed eliminarne uno, anche con la sola tastiera.
- **FR-020**: Il sistema MUST chiedere conferma prima di sostituire un percorso con modifiche non salvate, di sovrascrivere un altro percorso salvato con lo stesso nome o di eliminare un percorso salvato.
- **FR-021**: L'app MUST dichiarare, dove si salva, che i percorsi restano solo su quel dispositivo.

**Continuità**

- **FR-022**: Le regole di valutazione, i testi obbligatori e gli avvisi della feature 002 MUST restare invariati. In particolare, nessun percorso MUST essere presentato come "sicuro".

### Key Entities

- **Tappa**: un punto del percorso con il suo ordine. Può essere vuota oppure avere una posizione e un'etichetta: il nome del luogo scelto o le coordinate.
- **Luogo trovato**: un risultato della ricerca, con nome, informazioni per distinguerlo dagli omonimi e posizione.
- **Percorso**: la sequenza ordinata delle tappe con posizione. È quello che l'app valuta.
- **Percorso salvato**: un percorso conservato sul dispositivo dell'utente, con un nome unico e la data dell'ultimo salvataggio, senza valutazione del rischio.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Su uno schermo di 1280 × 800 px, all'apertura e senza scorrere, si vedono insieme la mappa, il titolo, la prima tappa, "Aggiungi tappa", la legenda e "Salva".
- **SC-002**: Un utente che conosce i nomi di partenza e arrivo costruisce un percorso di due tappe e ne vede la valutazione in meno di 1 minuto, senza toccare la mappa.
- **SC-003**: Per almeno 9 su 10 località note della zona coperta (paesi, passi e rifugi di un elenco di prova), il luogo corretto è tra i primi 5 risultati.
- **SC-004**: I risultati della ricerca di un luogo compaiono entro 2 secondi da quando l'utente smette di scrivere.
- **SC-005**: Il 100% dei contenuti e dei comandi del contratto della pagina della feature 002 resta disponibile nella nuova struttura.
- **SC-006**: La pagina non ha violazioni WCAG 2.1 A e AA rilevate dai controlli automatici, è pienamente usabile da 360 px di larghezza, e il percorso si costruisce, si valuta e si salva usando solo la tastiera.
- **SC-007**: Su mobile la pagina mantiene CLS ≤ 0,1 e INP ≤ 200 ms; LCP è ≤ 2,5 s sulla connessione di prova a 9 Mbps e, sulla 4G lenta, ≤ 3,7 s (deroga accettata dall'utente dopo la User Story 1; l'obiettivo iniziale era non superare i 3,2 s di prima).
- **SC-008**: Il 100% dei percorsi salvati si riapre sullo stesso dispositivo, anche dopo aver chiuso e riaperto l'app, con le stesse tappe, le stesse posizioni e lo stesso ordine.

## Assumptions

- **Libreria di componenti:** HeroUI v3, indicata dall'utente dopo la prima stesura. Questa spec fissa struttura e comportamento, non lo stile; le scelte di tema sono nel piano.
- **Sfondo nero del wireframe:** è quello dell'app di disegno, non una scelta di tema. Tema e colori vengono dalla libreria di componenti.
- **Lingua:** l'interfaccia resta in italiano, come il resto dell'app. "Build your path" diventa "Costruisci il tuo percorso", "Add waypoint" "Aggiungi tappa", "Legend" "Legenda", "Save" "Salva".
- **Percorso tra le tappe:** le tappe si uniscono in linea retta, come oggi. Il wireframe non chiede il calcolo automatico del percorso, che resta fuori scope: per seguire un itinerario reale servono tappe intermedie.
- **Titolo dell'app:** "Valanghe" resta come intestazione della pagina; il wireframe mostra solo il contenuto principale.
- **Schermo stretto:** il wireframe mostra solo lo schermo largo. Per quello stretto si mantiene l'approccio attuale: una colonna, sotto i 768 px.
- **Ricerca dei luoghi:** il servizio scelto copre Tirolo, Alto Adige e Trentino ed è utilizzabile gratis con attribuzione. Quanto bene trovi rifugi e passi (SC-003) si verifica all'inizio della User Story 2. I risultati nella zona coperta dai bollettini hanno la precedenza.
- **Comparsa della mappa con la 4G lenta:** la soglia LCP di 2,5 s su quella connessione è già registrata tra i "Da fare" del progetto e rimandata dall'utente. Con la nuova interfaccia si passa da 3,2 a 3,7 s: l'utente ha accettato il peggioramento.
- **Elenco dei percorsi salvati:** il wireframe non lo mostra, ma senza elenco il salvataggio non sarebbe utilizzabile. Si apre dal pannello; la forma precisa si decide nel piano, con la libreria di componenti.
- **Durata dei percorsi salvati:** se l'utente cancella i dati del browser, i percorsi salvati vanno persi; è una conseguenza accettata del salvataggio sul dispositivo.
- **Fuori scope:** account utente e sincronizzazione tra dispositivi, esportazione GPX, calcolo automatico del percorso, nome del luogo per i punti messi sulla mappa, riordino delle tappe per trascinamento, condivisione dei percorsi, nuove fonti di bollettini, modifiche alle regole di valutazione.

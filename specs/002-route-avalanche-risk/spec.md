# Feature Specification: Rischio valanghe lungo un percorso pianificato

**Feature Branch**: `002-route-avalanche-risk`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "Pianificazione di un'uscita con evidenza del rischio valanghe lungo il percorso. L'app recupera ogni giorno il bollettino valanghe ufficiale e permette all'utente di pianificare un'uscita (scialpinismo, ciaspole, escursionismo invernale) disegnando sulla mappa il percorso dal punto A al punto B. Per ogni tratto del percorso l'app confronta quota, esposizione e pendenza del terreno con il bollettino del giorno dell'uscita (grado di pericolo per zona e fascia di quota, problemi valanghivi con le loro esposizioni e fasce di quota) ed evidenzia sulla mappa i punti dove il rischio attuale è rilevante, spiegando perché. Mostra poi l'attrezzatura: sempre il kit obbligatorio (ARTVA, pala, sonda) più suggerimenti in base ai problemi valanghivi presenti sul percorso, così l'utente può decidere cosa portarsi. Decisioni prese: si parte da una sola fonte pilota di bollettini nel formato standard europeo EAWS (es. Euregio Tirolo–Alto Adige–Trentino), le altre fonti si aggiungeranno dopo; il percorso si inserisce solo disegnandolo sulla mappa (niente GPX né routing automatico per ora); il rischio si valuta con quota + esposizione + pendenza, non solo con la zona. L'app è uno strumento di supporto e non sostituisce la valutazione personale: il disclaimer resta."

## Decisioni di partenza

### Sessione 2026-12-22 (prima della spec)

- Q: Da quale copertura geografica si parte? → A: Da **una sola fonte pilota** che pubblica nel formato standard europeo (EAWS): il servizio valanghe dell'Euregio Tirolo–Alto Adige–Trentino. Le altre fonti si aggiungeranno con feature successive.
- Q: Come si inserisce il percorso? → A: **Solo disegnandolo sulla mappa**, punto per punto. Niente caricamento di tracce né calcolo automatico del percorso per ora.
- Q: Con quale precisione si valuta il rischio? → A: Con **quota, esposizione e pendenza** di ogni tratto, confrontate con i problemi valanghivi del bollettino; non solo con il grado della zona.
- Q: Cosa fa l'app con l'attrezzatura? → A: Mostra **sempre il kit obbligatorio** (ARTVA, pala, sonda) e **suggerisce il resto** in base ai problemi valanghivi presenti sul percorso.

## Clarifications

### Session 2026-12-22

- Q: Come si usa la pendenza per decidere se un tratto è "critico"? → A: Con una soglia unica di 30°, uguale per ogni grado di pericolo. Una soglia che dipende dal grado (metodo di riduzione) è un possibile miglioramento futuro.
- Q: Come si classifica un tratto ripido (≥30°) che non rientra in alcun problema valanghivo, in una zona con grado 4 o 5? → A: Almeno "da valutare", con una spiegazione che cita il grado: a quei gradi il pericolo è diffuso.
- Q: Se il bollettino distingue mattina e pomeriggio, come si valuta un tratto? → A: Con la situazione più severa (grado più alto e problemi di entrambe le parti), indicando nella spiegazione in quale parte della giornata vale ciascun elemento. L'utente non indica l'orario dell'uscita.
- Q: Come si trattano i pendii sopra il percorso, da cui una valanga può scendere fino al percorso? → A: Non si valutano in questa feature; ogni valutazione dichiara il limite. Il controllo dei pendii sovrastanti è rinviato a una feature successiva.
- Q: Quale data dell'uscita propone l'app all'apertura? → A: Domani, se il suo bollettino è già pubblicato; altrimenti oggi. L'utente può sempre cambiarla.
- Q (durante il piano): Il bollettino a volte usa come limite di quota "il limite del bosco" senza un valore in metri: come si confronta con la quota dei tratti? → A: Con una fascia prudente 1800–2200 m. "Sopra il limite del bosco" vale da 1800 m, "sotto il limite del bosco" vale fino a 2200 m; tra 1800 e 2200 m si applica la situazione più severa. La spiegazione dice che il limite è stimato.

## Contesto

La feature 001 ha creato lo scheletro dell'applicazione: backend, frontend e database comunicano, ma l'app non mostra ancora dati sulle valanghe.

Questa feature dà vita al prodotto. L'utente prepara un'uscita su neve e vuole sapere, prima di partire, **dove** il suo percorso incrocia le situazioni pericolose descritte dal bollettino del giorno. Il bollettino ufficiale descrive il pericolo per zone (micro-regioni) e per fasce di quota, e indica i **problemi valanghivi** del giorno (ad esempio neve ventata o strati deboli persistenti) con le esposizioni e le quote in cui si trovano. Leggere il bollettino e riportarlo mentalmente su ogni pendio del proprio itinerario è un lavoro lungo e soggetto a errori: l'app lo fa in modo sistematico e mostra il risultato sulla mappa, spiegando ogni segnalazione.

L'app **non** dice se un'uscita è sicura e non sostituisce la valutazione personale, la formazione né il bollettino ufficiale: evidenzia le corrispondenze tra percorso e bollettino, perché l'utente decida con più informazioni.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Disegnare un percorso e vedere dove incrocia il pericolo del giorno (Priority: P1)

L'utente apre la mappa, sceglie la data dell'uscita (oggi o domani) e disegna il percorso dal punto di partenza a quello di arrivo, aggiungendo un punto alla volta. Quando il percorso è completo, l'app valuta ogni tratto e lo colora sulla mappa secondo il livello di attenzione. Per ogni tratto segnalato l'utente legge **perché** è segnalato: quale problema valanghivo del bollettino coinvolge quel tratto, con quota, esposizione e pendenza del terreno, e il grado di pericolo valido a quella quota. L'app mostra anche la fonte del bollettino, l'orario di pubblicazione e il periodo di validità.

**Why this priority**: è il cuore del prodotto. Senza questa storia l'app non ha valore per l'utente; tutte le altre storie si appoggiano sulla valutazione del percorso.

**Independent Test**: con un bollettino noto per una micro-regione (per esempio "neve ventata sulle esposizioni N, NE, E sopra i 2200 m"), si disegna un percorso che attraversa un pendio ripido esposto a nord-est a 2400 m e un tratto pianeggiante a 1800 m. Il primo tratto risulta segnalato con la spiegazione del problema "neve ventata"; il secondo no.

**Acceptance Scenarios**:

1. **Given** il bollettino del giorno scelto è disponibile per la zona, **When** l'utente completa il disegno del percorso, **Then** ogni tratto viene classificato e mostrato sulla mappa con un livello di attenzione, e i tratti segnalati compaiono anche in un elenco testuale nell'ordine di percorrenza.
2. **Given** un tratto con pendenza di almeno 30°, a una quota e con un'esposizione che rientrano in un problema valanghivo del bollettino, **When** l'utente apre il dettaglio del tratto, **Then** vede il problema valanghivo, la sua fascia di quota e le sue esposizioni, la quota, l'esposizione e la pendenza del tratto, e il grado di pericolo valido a quella quota.
3. **Given** un tratto la cui quota ed esposizione rientrano in un problema valanghivo ma con pendenza inferiore a 30°, **When** la valutazione è completata, **Then** il tratto è segnalato con un livello di attenzione minore e la spiegazione dice che il terreno è poco ripido.
4. **Given** un percorso già valutato, **When** l'utente aggiunge, sposta o rimuove un punto, oppure cambia la data dell'uscita, **Then** la valutazione viene ricalcolata e la mappa e l'elenco si aggiornano.
5. **Given** il bollettino del giorno scelto non è ancora pubblicato o non copre una parte del percorso, **When** la valutazione è completata, **Then** quei tratti sono indicati esplicitamente come "dati non disponibili", senza alcun livello di attenzione inventato.
6. **Given** una valutazione mostrata, **When** l'utente la consulta, **Then** vede la fonte ufficiale del bollettino, l'orario di pubblicazione, il periodo di validità e il disclaimer che rimanda al bollettino ufficiale.
7. **Given** un tratto ripido almeno 30° che non rientra in alcun problema valanghivo, in una zona con grado di pericolo 4 o 5 alla sua quota, **When** la valutazione è completata, **Then** il tratto è "da valutare" e la spiegazione dice che a quel grado il pericolo è diffuso.

---

### User Story 2 - Sapere quale attrezzatura portare (Priority: P2)

Dopo la valutazione del percorso, l'utente vede la lista dell'attrezzatura. Il kit obbligatorio (ARTVA, pala, sonda) c'è sempre. Gli altri elementi sono suggerimenti motivati dai problemi valanghivi trovati sul percorso: per ognuno l'app dice quale problema lo motiva.

**Why this priority**: è la decisione pratica che l'utente prende la sera prima dell'uscita. Dipende dalla valutazione della User Story 1, ma aggiunge un valore distinto e verificabile da solo.

**Independent Test**: con un percorso valutato che attraversa un problema "neve ventata", la lista mostra il kit obbligatorio e almeno un suggerimento motivato da "neve ventata". Con un percorso che non incrocia alcun problema, la lista mostra solo il kit obbligatorio.

**Acceptance Scenarios**:

1. **Given** un qualunque percorso valutato, **When** l'utente apre la lista dell'attrezzatura, **Then** vede sempre ARTVA, pala e sonda, indicati come obbligatori.
2. **Given** un percorso che incrocia uno o più problemi valanghivi, **When** l'utente apre la lista, **Then** vede i suggerimenti legati a quei problemi, ciascuno con il problema che lo motiva, e nessun suggerimento duplicato.
3. **Given** un percorso che non incrocia alcun problema valanghivo, **When** l'utente apre la lista, **Then** vede solo il kit obbligatorio e un messaggio che ricorda che l'assenza di segnalazioni non significa assenza di pericolo.
4. **Given** un percorso con tratti "dati non disponibili", **When** l'utente apre la lista, **Then** l'app avvisa che i suggerimenti non tengono conto di quei tratti.

---

### Edge Cases

- **Percorso fuori dalla zona coperta:** se nessun tratto cade nella zona della fonte pilota, l'app lo dice chiaramente e non mostra livelli di attenzione.
- **Percorso a cavallo di più micro-regioni:** ogni tratto è valutato con il bollettino della propria micro-region; il dettaglio indica la micro-region.
- **Grado diverso sopra e sotto una quota:** il tratto usa il grado valido alla propria quota.
- **Limite di quota espresso come "limite del bosco":** vale la fascia prudente 1800–2200 m (vedi Clarifications). Un tratto in quella fascia riceve la situazione più severa, e la spiegazione dice che il limite è stimato.
- **Pericolo diverso tra mattina e pomeriggio:** se il bollettino distingue le due parti del giorno, l'app valuta il tratto con la situazione più severa e segnala che il pericolo cambia nel corso della giornata.
- **Problema valanghivo senza fascia di quota o senza esposizioni:** si considera esteso a tutte le quote o a tutte le esposizioni, come previsto dallo standard europeo.
- **Bollettino aggiornato durante la giornata:** l'app usa la versione più recente e ne mostra l'orario di pubblicazione.
- **Bollettino scaduto:** non è mai presentato come attuale; i tratti interessati risultano "dati non disponibili".
- **Fonte dei bollettini non raggiungibile:** l'app usa l'ultimo bollettino valido già acquisito; se non ne ha uno valido per la data scelta, lo dichiara.
- **Dati del terreno mancanti in un punto:** il tratto risulta "dati non disponibili" per quota, esposizione o pendenza, e non viene classificato come sicuro.
- **Terreno pianeggiante:** un tratto quasi piano non ha un'esposizione significativa; non riceve segnalazioni legate all'esposizione.
- **Percorso troppo corto o con un solo punto:** l'app non avvia la valutazione e chiede di aggiungere almeno un secondo punto.
- **Percorso molto lungo:** oltre la lunghezza massima consentita, l'app chiede di accorciarlo invece di valutarlo parzialmente.

## Requirements *(mandatory)*

### Functional Requirements

**Acquisizione del bollettino**

- **FR-001**: Il sistema MUST acquisire automaticamente i bollettini della fonte pilota ogni giorno e controllare più volte al giorno se sono stati pubblicati aggiornamenti.
- **FR-002**: Per ogni bollettino il sistema MUST conservare la fonte, l'orario di pubblicazione, il periodo di validità e, per ogni micro-region coperta: il grado di pericolo (scala europea a 5 gradi), con l'eventuale distinzione per quota e per parte della giornata, e i problemi valanghivi con le rispettive esposizioni e fasce di quota.
- **FR-003**: Il sistema MUST conservare i confini delle micro-regioni della fonte pilota, così da sapere in quale micro-region cade ogni punto del percorso.
- **FR-004**: Se la fonte non è raggiungibile o pubblica dati non validi, il sistema MUST mantenere l'ultimo bollettino valido acquisito e MUST NOT sostituirlo con dati incompleti.

**Disegno del percorso**

- **FR-005**: L'utente MUST poter scegliere la data dell'uscita tra oggi e domani. All'apertura il sistema MUST proporre domani se il bollettino di domani è già pubblicato, altrimenti oggi.
- **FR-006**: L'utente MUST poter disegnare il percorso sulla mappa aggiungendo punti in sequenza dal punto di partenza al punto di arrivo, sia con il puntatore o il tocco sia da tastiera.
- **FR-007**: L'utente MUST poter annullare l'ultimo punto, spostare un punto esistente e cancellare l'intero percorso.
- **FR-008**: La mappa MUST mostrare il rilievo del terreno in modo sufficiente a disegnare un percorso di montagna.
- **FR-009**: Il sistema MUST rifiutare percorsi con meno di due punti o più lunghi di 30 km, con un messaggio che spiega il limite.

**Valutazione del rischio lungo il percorso**

- **FR-010**: Il sistema MUST suddividere il percorso in tratti di lunghezza non superiore a 50 m e, per ogni tratto, determinare quota, esposizione e pendenza del terreno da un modello del terreno, e la micro-region in cui cade.
- **FR-011**: Per ogni tratto il sistema MUST determinare il grado di pericolo valido alla sua quota secondo il bollettino della sua micro-region per la data dell'uscita.
- **FR-012**: Il sistema MUST classificare ogni tratto in uno di questi livelli di attenzione:
  - **Critico**: quota ed esposizione del tratto rientrano in almeno un problema valanghivo del bollettino e la pendenza è di almeno 30°.
  - **Da valutare**: quota ed esposizione rientrano in almeno un problema valanghivo, ma la pendenza è inferiore a 30°; oppure il tratto non rientra in alcun problema, ha pendenza di almeno 30° e il grado di pericolo alla sua quota è 4 (forte) o 5 (molto forte).
  - **Nessuna corrispondenza**: nessuna delle condizioni precedenti è soddisfatta.
  - **Dati non disponibili**: manca il bollettino valido per la data, la micro-region non è coperta o mancano i dati del terreno.
- **FR-013**: Per ogni tratto classificato "critico" o "da valutare", il sistema MUST fornire una spiegazione che indica: i problemi valanghivi coinvolti con la loro fascia di quota e le loro esposizioni (oppure, se la segnalazione dipende solo dal grado 4 o 5, che il pericolo è diffuso a quel grado), la quota, l'esposizione e la pendenza del tratto, il grado di pericolo valido a quella quota e la micro-region.
- **FR-014**: Se il bollettino distingue mattina e pomeriggio, il sistema MUST valutare il tratto con la situazione più severa: il grado più alto tra le due parti della giornata e i problemi valanghivi di entrambe. La spiegazione MUST indicare in quale parte della giornata vale ciascun elemento (per esempio "nel pomeriggio: neve bagnata").
- **FR-015**: Il sistema MUST ricalcolare la valutazione quando il percorso o la data dell'uscita cambiano.
- **FR-016**: Il sistema MUST NOT presentare un tratto come "sicuro": il livello più basso è "nessuna corrispondenza", accompagnato dal grado di pericolo della zona.

**Presentazione dei risultati**

- **FR-017**: La mappa MUST mostrare ogni tratto con il suo livello di attenzione distinguibile non solo dal colore (anche per spessore, tratteggio o simbolo), con una legenda.
- **FR-018**: Il sistema MUST mostrare un elenco testuale dei tratti "critico" e "da valutare", nell'ordine di percorrenza, con la distanza dalla partenza, la spiegazione e la possibilità di evidenziare il tratto sulla mappa.
- **FR-019**: Il sistema MUST mostrare un riepilogo del percorso: lunghezza, dislivello positivo, quota massima, grado di pericolo più alto incontrato e numero di tratti per livello di attenzione.
- **FR-020**: Ogni valutazione MUST indicare la fonte ufficiale del bollettino, l'orario di pubblicazione, il periodo di validità e l'attribuzione richiesta dalla licenza della fonte.
- **FR-021**: Il grado di pericolo MUST essere mostrato con numero ed etichetta della scala europea, non solo con il colore.
- **FR-022**: Il disclaimer che rimanda al bollettino ufficiale e alla valutazione personale MUST restare visibile insieme alla valutazione. Ogni valutazione MUST dichiarare che i pendii sopra il percorso, da cui una valanga può scendere fino al percorso, non sono stati valutati.

**Attrezzatura**

- **FR-023**: Per ogni percorso valutato il sistema MUST mostrare il kit obbligatorio (ARTVA, pala, sonda), indicato come obbligatorio, indipendentemente dal risultato della valutazione.
- **FR-024**: Il sistema MUST suggerire attrezzatura aggiuntiva in base ai problemi valanghivi presenti nei tratti "critico" o "da valutare", secondo una tabella documentata che associa a ogni tipo di problema i suggerimenti corrispondenti.
- **FR-025**: Ogni suggerimento MUST indicare il problema valanghivo che lo motiva; un suggerimento motivato da più problemi MUST comparire una sola volta, con tutti i problemi che lo motivano.
- **FR-026**: Se il percorso non incrocia problemi valanghivi, la lista MUST contenere solo il kit obbligatorio e un avviso che l'assenza di segnalazioni non significa assenza di pericolo.

### Key Entities

- **Bollettino**: la previsione ufficiale di una fonte per un periodo di validità. Ha fonte, orario di pubblicazione, periodo di validità e una valutazione per ogni micro-region coperta.
- **Micro-region**: zona elementare in cui il bollettino suddivide il territorio, con un identificativo standard europeo, un nome e un confine geografico.
- **Grado di pericolo**: valore della scala europea da 1 (debole) a 5 (molto forte), eventualmente diverso sopra e sotto una quota di riferimento e tra mattina e pomeriggio.
- **Problema valanghivo**: una delle situazioni tipo dello standard europeo (neve fresca, neve ventata, strati deboli persistenti, neve bagnata, valanghe di slittamento), con le esposizioni interessate e la fascia di quota.
- **Esposizione**: una delle otto direzioni cardinali e intercardinali (N, NE, E, SE, S, SO, O, NO) verso cui è rivolto un pendio.
- **Fascia di quota**: intervallo di quote, con un limite inferiore, superiore o entrambi.
- **Uscita pianificata**: la data dell'uscita e il percorso disegnato dall'utente, come sequenza ordinata di punti.
- **Tratto del percorso**: porzione del percorso con la sua posizione, quota, esposizione, pendenza e micro-region.
- **Valutazione del tratto**: il livello di attenzione del tratto e la sua spiegazione (problemi coinvolti, grado di pericolo alla quota del tratto).
- **Lista dell'attrezzatura**: il kit obbligatorio più i suggerimenti, ciascuno con i problemi valanghivi che lo motivano.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un utente alla prima visita disegna un percorso di 10 punti e ne legge la valutazione in meno di 3 minuti.
- **SC-002**: Per un percorso fino a 30 km, la valutazione compare entro 5 secondi dal completamento o dalla modifica del percorso.
- **SC-003**: Su un insieme di percorsi di riferimento con bollettino e terreno noti, il 100% dei tratti riceve il livello di attenzione previsto dalle regole di classificazione, senza falsi "nessuna corrispondenza" sui tratti che rientrano in un problema valanghivo.
- **SC-004**: Il 100% dei tratti "critico" e "da valutare" ha una spiegazione completa (problema, fascia di quota ed esposizioni, quota, esposizione e pendenza del tratto, grado di pericolo, micro-region).
- **SC-005**: Il 100% delle valutazioni mostra fonte, orario di pubblicazione e periodo di validità; nessun bollettino scaduto viene presentato come attuale.
- **SC-006**: Un bollettino nuovo o aggiornato dalla fonte pilota è disponibile nell'app entro 30 minuti dalla pubblicazione.
- **SC-007**: Il 100% delle liste dell'attrezzatura contiene il kit obbligatorio, e il 100% dei suggerimenti indica il problema valanghivo che lo motiva.
- **SC-008**: Le pagine della feature non hanno violazioni WCAG 2.1 AA rilevate dai controlli automatici, sono pienamente usabili da 360 px di larghezza e il percorso si può disegnare e valutare usando solo la tastiera.
- **SC-009**: La pagina della mappa rientra nelle soglie "buone" dei Core Web Vitals su mobile (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1).

## Assumptions

- **Fonte pilota:** il servizio valanghe dell'Euregio Tirolo–Alto Adige–Trentino pubblica bollettini aperti nel formato standard europeo, con i confini delle micro-regioni e una licenza che ne consente il riuso con attribuzione. La verifica di formato, licenza e orari di pubblicazione è parte del piano.
- **Data dell'uscita:** solo oggi o domani, perché il bollettino copre al massimo il giorno successivo. Il bollettino del giorno dopo è di solito pubblicato nel pomeriggio; prima di allora, per domani risultano "dati non disponibili".
- **Soglia di pendenza:** 30° è la soglia convenzionale sotto la quale i distacchi di valanghe a lastroni sono rari. È un valore del dominio, uguale per ogni grado di pericolo e documentato. Una soglia che scende al crescere del grado (sul modello del metodo di riduzione) è rinviata a una feature successiva.
- **Limite noto della valutazione:** l'app valuta il terreno su cui passa il percorso, **non** i pendii sovrastanti da cui una valanga può scendere fino al percorso (zone di accumulo). Questo limite è dichiarato in ogni valutazione (FR-022); il controllo dei pendii sovrastanti è rinviato a una feature successiva.
- **Modello del terreno:** esiste un modello del terreno aperto per l'area della fonte pilota, con una risoluzione sufficiente a stimare pendenza ed esposizione a scala di pendio. La scelta del dato è parte del piano.
- **Tabella dell'attrezzatura:** l'associazione tra tipi di problema valanghivo e suggerimenti (per esempio zaino airbag) è definita nel piano a partire da fonti riconosciute della prevenzione valanghe, e documentata nell'app.
- **Kit obbligatorio:** in Italia ARTVA, pala e sonda sono obbligatori per chi frequenta terreno innevato dove esistono rischi di valanghe (D.Lgs. 40/2021); l'app li mostra sempre come obbligatori, anche fuori dall'Italia.
- **Nessun account:** il percorso vive nella sessione dell'utente. Salvataggio, condivisione e storico delle uscite sono fuori dallo scope di questa feature.
- **Fuori scope:** altre fonti di bollettini, caricamento di tracce GPX, calcolo automatico del percorso, previsioni oltre il giorno successivo, notifiche.

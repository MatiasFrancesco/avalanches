# Feature Specification: Scheletro del progetto (backend, frontend e database)

**Feature Branch**: `001-project-skeleton`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "iniziamo a setuppare il be e il fe."

## Clarifications

### Session 2026-12-21

- Q: Lo scheletro include già il database? → A: Sì. Il database gira in locale e il controllo di stato del backend ne verifica la raggiungibilità.
- Q: Come si avvia l'ambiente di sviluppo? → A: Con un solo comando, che avvia database, backend e frontend insieme.
- Q: Serve già una pipeline di integrazione continua? → A: No. Per ora basta un comando locale che esegue tutti i test; la CI sarà una feature separata, quando il repository avrà un remote.

## Contesto

Il repository oggi contiene solo la configurazione del metodo di lavoro (Spec Kit, Probity, constitution): non esiste codice applicativo. Questa feature crea lo **scheletro funzionante** ("walking skeleton") dell'applicazione: le tre parti (database, backend, frontend) esistono, si avviano insieme e comunicano tra loro, e la base per lo sviluppo guidato dai test è pronta.

La feature **non** mostra bollettini valanghe e non integra fonti dati esterne: quelle arrivano con le feature successive, che partiranno da questo scheletro.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Avviare l'ambiente con un comando e verificarne lo stato (Priority: P1)

Lo sviluppatore (o chi clona il repository dal portfolio) avvia l'intero ambiente locale (database, backend e frontend) con un solo comando. Poi interroga il backend e ottiene lo stato del sistema: il backend è attivo e il database è raggiungibile.

**Why this priority**: senza un ambiente avviabile e verificabile nessun'altra feature può essere sviluppata né mostrata. È la fondazione di tutto il progetto.

**Independent Test**: da un clone pulito, con i prerequisiti installati, si esegue il comando di avvio e si interroga il controllo di stato del backend: risponde che il servizio è operativo e che il database è raggiungibile.

**Acceptance Scenarios**:

1. **Given** un clone pulito del repository e i prerequisiti installati, **When** lo sviluppatore esegue il comando di avvio documentato, **Then** database, backend e frontend risultano in esecuzione senza altri passi manuali.
2. **Given** l'ambiente avviato, **When** si interroga il controllo di stato del backend, **Then** la risposta indica che il servizio è operativo e che il database è raggiungibile.
3. **Given** l'ambiente avviato e il database fermato, **When** si interroga il controllo di stato, **Then** la risposta indica che il database non è raggiungibile, e il backend continua a rispondere.

---

### User Story 2 - Aprire l'applicazione e vedere la pagina iniziale (Priority: P2)

Un visitatore apre l'applicazione nel browser e vede una pagina iniziale con il nome dell'applicazione, l'avviso che si tratta di un progetto dimostrativo che non sostituisce i bollettini ufficiali, e un'indicazione testuale dello stato del servizio.

**Why this priority**: dimostra che frontend e backend comunicano davvero e fissa da subito il disclaimer e i requisiti di accessibilità della constitution. Dipende dalla User Story 1.

**Independent Test**: con l'ambiente avviato si apre l'applicazione nel browser: compaiono nome, disclaimer e stato "servizio operativo". Fermando il backend e ricaricando la pagina compare un messaggio chiaro di servizio non raggiungibile.

**Acceptance Scenarios**:

1. **Given** l'ambiente avviato, **When** il visitatore apre l'applicazione, **Then** vede il nome dell'applicazione, il disclaimer dimostrativo e lo stato del servizio espresso a parole.
2. **Given** il backend non raggiungibile, **When** il visitatore apre l'applicazione, **Then** la pagina si carica comunque e mostra un messaggio comprensibile che il servizio non è al momento disponibile.
3. **Given** uno schermo largo 360 px, **When** il visitatore apre l'applicazione, **Then** tutti i contenuti sono leggibili senza scorrimento orizzontale.
4. **Given** un visitatore che usa solo la tastiera o un lettore di schermo, **When** naviga la pagina, **Then** raggiunge e comprende tutti i contenuti, compreso lo stato del servizio.

---

### User Story 3 - Eseguire tutti i test con un comando (Priority: P3)

Lo sviluppatore esegue con un solo comando tutti i test automatici di backend e frontend e ottiene un esito chiaro (riuscito o fallito, con i test falliti indicati). Tra i test ci sono quelli che verificano automaticamente le regole di dipendenza tra i livelli dell'architettura definite nella constitution.

**Why this priority**: è la base del ciclo red → green → refactor imposto dalla constitution per tutte le feature future. Viene dopo perché i test delle User Story 1 e 2 nascono comunque durante la loro implementazione.

**Independent Test**: si esegue il comando dei test e si verifica l'esito positivo; poi si introduce di proposito una dipendenza vietata tra livelli e si verifica che la suite fallisca indicando la regola violata.

**Acceptance Scenarios**:

1. **Given** il codice dello scheletro, **When** lo sviluppatore esegue il comando dei test, **Then** vengono eseguiti i test di backend e frontend e l'esito complessivo è riportato in modo chiaro.
2. **Given** un test che fallisce, **When** si esegue il comando dei test, **Then** l'esito complessivo è "fallito" e il comando termina con un codice di errore.
3. **Given** una dipendenza vietata tra livelli dell'architettura, **When** si esegue il comando dei test, **Then** la suite fallisce e indica la regola violata.

---

### Edge Cases

- **Database non raggiungibile all'avvio o durante l'uso**: il backend parte e risponde comunque; il controllo di stato segnala il database come non raggiungibile invece di andare in errore.
- **Backend non raggiungibile dal frontend**: la pagina non si blocca e non resta vuota; mostra un messaggio comprensibile, senza dettagli tecnici.
- **Risposta lenta del backend**: la pagina mostra uno stato di attesa e, superato un tempo limite, lo stato "non disponibile" invece di attendere all'infinito.
- **Risorse locali occupate** (per esempio una porta già in uso): l'avvio fallisce con un messaggio che indica la causa, invece di partire a metà.
- **Configurazione locale assente**: l'ambiente si avvia con valori di sviluppo predefiniti e documentati; nessun segreto reale è necessario né presente nel repository.
- **Richiesta a un indirizzo inesistente del backend**: la risposta è un errore nel formato uniforme dell'API, non una pagina generica.

## Requirements *(mandatory)*

### Functional Requirements

**Ambiente e avvio**

- **FR-001**: Il progetto MUST permettere di avviare database, backend e frontend in locale con un unico comando documentato.
- **FR-002**: Al primo avvio la base dati MUST essere predisposta automaticamente, senza passi manuali.
- **FR-003**: Il repository MUST NOT contenere segreti; i valori di configurazione locali MUST avere default di sviluppo documentati, con un esempio di configurazione versionato.
- **FR-004**: Le istruzioni di avvio (prerequisiti, comando di avvio, comando dei test, indirizzi dell'applicazione) MUST essere documentate nel repository.

**Backend**

- **FR-005**: Il backend MUST esporre un controllo di stato che riporta lo stato complessivo del servizio e la raggiungibilità del database.
- **FR-006**: Se il database non è raggiungibile, il controllo di stato MUST segnalarlo senza che il backend smetta di rispondere.
- **FR-007**: Gli errori del backend MUST avere un formato uniforme e documentato, anche per gli indirizzi inesistenti.
- **FR-008**: Il contratto dell'API MUST essere descritto in modo leggibile dalle macchine e consultabile in ambiente di sviluppo.
- **FR-009**: Il backend MUST accettare richieste dal frontend in ambiente di sviluppo.

**Frontend**

- **FR-010**: Il frontend MUST mostrare una pagina iniziale con il nome dell'applicazione e il disclaimer: progetto dimostrativo, non sostituisce i bollettini ufficiali.
- **FR-011**: La pagina iniziale MUST mostrare lo stato del servizio ricavato dal backend, espresso con un testo e non solo con un colore.
- **FR-012**: Se il backend non risponde entro un tempo limite o risponde con un errore, la pagina MUST mostrare un messaggio comprensibile di servizio non disponibile.
- **FR-013**: La pagina iniziale MUST essere usabile da 360 px di larghezza, navigabile da tastiera e comprensibile con un lettore di schermo (WCAG 2.1 AA).

**Qualità e test**

- **FR-014**: Un unico comando documentato MUST eseguire tutti i test automatici di backend e frontend, riportare l'esito complessivo e terminare con un codice di errore se un test fallisce.
- **FR-015**: Le regole di dipendenza tra i livelli dell'architettura (Principio VII della constitution) MUST essere verificate da test automatici che falliscono in caso di violazione. *(2026-12-22, decisione dell'utente: in questa feature sono verificate solo le regole dei layer che contengono codice, cioè Infrastructure e Api. Le regole di Domain e Application sono rinviate alla prima feature che aggiunge tipi a quei layer.)*
- **FR-016**: Ogni comportamento introdotto da questa feature MUST essere coperto da test scritti prima del codice, secondo il ciclo red → green → refactor.
- **FR-017**: La verifica della raggiungibilità del database MUST essere coperta da test di integrazione su un database reale ed effimero.

### Key Entities

- **Stato del sistema**: la fotografia della salute dell'applicazione in un dato istante. Comprende lo stato complessivo (operativo / non operativo), lo stato di ogni componente verificato (oggi solo il database) e l'istante della verifica.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Partendo da un clone pulito, con i prerequisiti installati, chi segue le istruzioni vede la pagina iniziale funzionante in meno di 10 minuti, eseguendo un solo comando di avvio (escluso il primo download delle dipendenze).
- **SC-002**: Con l'ambiente avviato, lo stato del servizio compare sulla pagina iniziale entro 3 secondi dall'apertura.
- **SC-003**: Fermando il database, il controllo di stato lo segnala come non raggiungibile entro 10 secondi, senza riavviare il backend.
- **SC-004**: Con il backend fermo, la pagina iniziale mostra il messaggio di servizio non disponibile entro 10 secondi, nel 100% dei tentativi.
- **SC-005**: L'intera suite di test si esegue con un comando e termina in meno di 5 minuti su una macchina di sviluppo (escluso il primo download delle dipendenze).
- **SC-006**: Una dipendenza vietata tra livelli introdotta di proposito fa fallire la suite nel 100% dei casi.
- **SC-007**: La pagina iniziale non ha violazioni di accessibilità gravi o critiche ai controlli automatici, ed è pienamente utilizzabile da tastiera.
- **SC-008**: Nella build di produzione locale la pagina iniziale rispetta le soglie della constitution: LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1. INP richiede interazioni reali: nella misura di laboratorio si usa come indicatore il Total Blocking Time (≤ 200 ms).

## Assumptions

- Chi avvia il progetto ha installato i prerequisiti elencati nelle istruzioni (runtime dei container, SDK del backend, runtime del frontend).
- Lo scope è solo l'**ambiente locale di sviluppo**: deploy, hosting e pipeline di integrazione continua sono fuori scope e saranno feature separate.
- La feature non include bollettini, regioni, fonti dati esterne, mappe, autenticazione né account utente.
- L'interfaccia è in italiano; la localizzazione in altre lingue è fuori scope.
- Lo stack, l'architettura a livelli e i contesti (Bulletins, Regions) sono quelli fissati nella constitution v1.1.1. Lo scheletro predispone la struttura a livelli ma non crea ancora modelli di dominio: nascono con le feature che ne hanno bisogno (YAGNI).
- Il controllo di stato è pubblico e non espone informazioni sensibili (versioni interne, stringhe di connessione, stack trace).

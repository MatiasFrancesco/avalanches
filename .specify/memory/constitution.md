<!--
Sync Impact Report
- Versione: 1.1.0 → 1.1.1 (PATCH: risolve il TODO(GENERATED_MIGRATIONS) già previsto in 1.1.0)
- Principi modificati:
  - IV. Nessuna modifica di file dalla shell: ammessa l'unica eccezione `dotnet ef migrations
    add/remove`, con divieto di modificare a mano le migrazioni, TDD sulle entità e test di
    integrazione su PostgreSQL
- Sezioni aggiunte: nessuna
- Sezioni rimosse: nessuna
- Template dipendenti: nessuna modifica in questo comando.
- TODO differiti: nessuno.
-->

# Valanghe Constitution

Valanghe è un'applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.
Questa constitution fissa le regole non negoziabili del progetto; prevale su ogni altra pratica.

## Core Principles

### I. Test-Driven Development (NON NEGOZIABILE)

- Ogni task che produce o modifica codice MUST seguire il ciclo **red → green → refactor**:
  1. **Red:** un solo test, il più piccolo possibile, eseguito e visto fallire per il motivo atteso
     (un'asserzione, non un errore di sintassi o di import).
  2. **Green:** il codice di produzione minimo che fa passare quel test, con tutta la suite verde.
  3. **Refactor:** miglioramento del codice a suite verde, senza aggiungere comportamento.
- Il codice di produzione MUST NOT essere scritto senza un test che prima fallisce.
- Nei bug fix il test di Red MUST riprodurre il bug ed è il test di regressione.
- I test MUST essere eseguiti davvero e il loro esito letto; non si dichiara un task completato senza
  la suite verde.
- Il rispetto del ciclo è imposto da **Probity** (hook `PreToolUse`); un blocco di Probity non
  si aggira mai: si corregge il processo o si chiede all'utente.

**Razionale:** il TDD rende il comportamento verificabile e il design guidato dall'uso; l'enforcement
automatico impedisce che la disciplina si perda sotto pressione.

### II. Clean Code nel refactor

Nella fase di refactor, codice di produzione e di test MUST rispettare:

- nomi che rivelano l'intenzione, senza abbreviazioni criptiche né nomi generici;
- funzioni piccole, che fanno una cosa sola a un solo livello di astrazione, con pochi parametri
  (idealmente ≤ 3) e nessun parametro booleano che cambia il comportamento;
- principi SOLID, in particolare Single Responsibility;
- DRY: nessuna duplicazione di logica o di conoscenza;
- nessun effetto collaterale nascosto, con separazione tra comandi e query;
- nessun numero o stringa magica: costanti con un nome;
- gestione degli errori esplicita, senza errori silenziati e senza `null` evitabili;
- commenti solo per spiegare il perché; niente codice commentato o morto;
- KISS e YAGNI: nessuna astrazione per esigenze ipotetiche;
- test F.I.R.S.T. (veloci, indipendenti, ripetibili, auto-verificanti, tempestivi), un concetto per
  test e un nome che descrive il comportamento atteso;
- regola del boy scout: il codice toccato resta più pulito di come era, sempre a suite verde.

**Razionale:** è un progetto da portfolio: il codice stesso è il prodotto che viene valutato.

### III. Spec-Driven Development e tracciabilità

- Ogni **feature** MUST passare dal flusso Spec Kit completo (`/speckit-specify` → `/speckit-plan`
  → `/speckit-tasks` → `/speckit-implement`, con `/speckit-clarify` e `/speckit-analyze` quando
  servono). Nessun codice di una feature prima che esistano `spec.md`, `plan.md` e `tasks.md`.
- Ogni **bug fix** MUST passare dal flusso bug di Spec Kit (`/speckit-bug-assess` →
  `/speckit-bug-fix` → `/speckit-bug-test`).
- I **fix puntuali** (piccoli, localizzati, ovvi, senza nuovi requisiti) sono esentati dalla spec,
  ma non dal TDD quando cambiano il comportamento del codice. Una modifica non va mai declassata a
  fix puntuale per saltare la spec; nel dubbio si chiede all'utente.
- **Ogni** modifica MUST essere registrata in `PROJECT_DOCUMENTATION.md` (cosa e perché), nella
  stessa sessione e prima del commit.

**Razionale:** specifiche e registro rendono ogni scelta ricostruibile e spiegabile a chi valuta il
progetto.

### IV. Nessuna modifica di file dalla shell

- È vietato creare, modificare, copiare o spostare file, o scrivere codice, tramite la shell (Bash o
  PowerShell): redirezioni, `tee`, `sed -i`, cmdlet di scrittura, script inline e simili.
- I file si creano e si modificano **solo** con gli strumenti `Write` ed `Edit`.
- La shell è consentita solo per: eseguire test, build e linter; usare git; installare dipendenze;
  lanciare gli script di Spec Kit; letture e diagnostica senza effetti sui file; creare cartelle.
- Lo scaffolding da shell è vietato: niente `dotnet new` né generatori di progetto (es.
  `npm create vite`). I file di progetto (`.slnx`, `.csproj`, `package.json`, configurazioni) MUST
  essere scritti con `Write`/`Edit`. `dotnet add package` e `npm install` sono consentiti, perché
  gestiscono le dipendenze.
- **Unica eccezione: migrazioni EF Core.** `dotnet ef migrations add` e `dotnet ef migrations
  remove` sono consentiti, solo per creare o rimuovere migrazioni in
  `Infrastructure/Persistence/Migrations`. Condizioni:
  - le migrazioni generate MUST NOT essere modificate a mano: per correggerne una si rimuove e si
    rigenera;
  - le modifiche alle entità e alla configurazione EF che originano la migrazione seguono comunque
    il ciclo TDD (Principio I);
  - ogni migrazione MUST essere verificata da test di integrazione su PostgreSQL (Testcontainers).

**Razionale:** le scritture da shell non passano dal controllo TDD di Probity e lo renderebbero
inefficace.

### V. Dati affidabili e trasparenti

- Ogni bollettino mostrato MUST indicare la **fonte ufficiale** (il servizio valanghe regionale o
  nazionale, ad esempio tramite EAWS) e l'**orario di pubblicazione o aggiornamento**.
- Ogni bollettino MUST indicare il proprio **periodo di validità**. Un bollettino fuori validità MUST
  essere segnalato come scaduto, mai presentato come attuale.
- Se il dato di una regione non è disponibile, l'app MUST dichiararlo esplicitamente. Non si
  inventano, stimano o interpolano gradi di pericolo, né si mostrano dati di esempio come se
  fossero reali.
- Il grado di pericolo MUST seguire la scala europea a 5 gradi (EAWS) senza reinterpretazioni.
- Licenze e obblighi di attribuzione delle fonti MUST essere rispettati.
- L'app MUST dichiarare in modo visibile che è un progetto dimostrativo e rimandare ai bollettini
  ufficiali per ogni decisione in montagna.

**Razionale:** un'informazione sul rischio valanghe sbagliata o falsamente attuale può mettere in
pericolo delle persone.

### VI. Qualità da portfolio

- **Accessibilità:** l'interfaccia MUST rispettare WCAG 2.1 livello AA. In particolare, il grado di
  pericolo MUST NOT essere comunicato solo dal colore: va affiancato da numero ed etichetta.
- **Responsive:** l'app MUST essere pienamente usabile da 360 px di larghezza in su.
- **Prestazioni:** le pagine principali MUST rientrare nelle soglie "buone" dei Core Web Vitals su
  mobile (LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1).
- La verifica di accessibilità e prestazioni MUST far parte dei criteri di completamento delle
  feature che toccano l'interfaccia.

**Razionale:** il progetto dimostra competenze professionali; qualità percepita e inclusività ne
fanno parte quanto il codice.

### VII. Architettura Domain-Driven a layer

- Il backend è un **monolite**: un solo deploy e un solo database. Modular monolith o estrazione
  di servizi solo se motivati (YAGNI) e approvati dall'utente.
- Il backend MUST rispettare questi layer, con le dipendenze che puntano verso il Domain:
  - **Api**: `Controllers` (controller ASP.NET Core) e `Dtos`. Traduce HTTP ↔ applicazione, senza
    logica di business. Conosce Infrastructure solo per la registrazione delle dipendenze in
    `Program.cs`.
  - **Application**: `Services`, uno per caso d'uso, che coordinano senza decidere; le **porte**
    verso l'esterno (es. `IBulletinRepository`, `IBulletinSource`, `IClock`).
  - **Domain**: aggregati e value object che contengono le regole di business. Zero dipendenze da
    framework, database o rete.
  - **Infrastructure**: implementa le porte. `Persistence` (EF Core), `Repositories`, `Sources`
    (anti-corruption layer verso i formati esterni, es. CAAML) e `Ingestion` in background.
- Il **modello anemico** è vietato: una regola di business MUST stare nell'entità o nel value
  object a cui appartiene, non in un service. Un valore non valido MUST essere impossibile da
  costruire (es. un grado di pericolo fuori da 1–5).
- I bounded context **Bulletins** e **Regions** sono cartelle e namespace dentro ogni progetto;
  l'acquisizione dei dati esterni è un anti-corruption layer: i formati esterni non entrano mai nel
  Domain.
- Il tempo MUST essere iniettato (`IClock`): nessuna lettura diretta dell'orologio di sistema nel
  Domain o in Application.
- Il rispetto dei layer MUST essere verificato da test di architettura automatici.

**Razionale:** il DDD mette le regole del rischio valanghe in un solo punto, testabile in
isolamento; i layer rendono il TDD rapido e il codice leggibile per chi valuta il portfolio.

## Vincoli aggiuntivi

### Stack tecnologico

| Area | Scelta |
|---|---|
| Backend | .NET 10 (LTS), ASP.NET Core con controller, API REST, OpenAPI, errori come ProblemDetails |
| Database | PostgreSQL tramite EF Core; PostGIS solo se servono geometrie lato server |
| Test backend | xUnit, un progetto di test per layer, test di architettura, Testcontainers per PostgreSQL |
| Frontend | React + Vite + TypeScript (strict), organizzato per feature |
| Test frontend | Vitest + Testing Library; end-to-end con Playwright |
| Repository | monorepo: `backend/` (soluzione .NET) e `frontend/` |

- Cambiare una voce di questa tabella è un emendamento della constitution.
- **Lingua:** gli identificatori del codice MUST essere in inglese; documentazione, spec e
  descrizioni dei commit sono in italiano.

### Altri vincoli

- **Segreti:** chiavi, token e file `.env` MUST NOT essere versionati.
- **Dipendenze esterne:** ogni fonte dati esterna MUST essere isolata dietro un'interfaccia testabile,
  così che i test non dipendano dalla rete.

## Flusso di sviluppo e quality gate

- Feature e bug fix vivono su un branch dedicato creato da Spec Kit; i fix puntuali possono andare
  su `main`.
- Il "Constitution Check" di `/speckit-plan` MUST verificare la conformità ai principi I–VII e allo
  stack tecnologico prima della progettazione e di nuovo dopo.
- In `/speckit-tasks` i test sono obbligatori: ogni task che produce codice MUST indicare i test da
  scrivere per primi.
- Un task è completato solo con: test scritti prima del codice, suite verde, refactor Clean Code
  eseguito e voce in `PROJECT_DOCUMENTATION.md`.
- I commit si fanno solo su richiesta dell'utente.

## Governance

- Questa constitution prevale su ogni altra pratica del progetto. `CLAUDE.md` contiene le istruzioni
  operative e MUST restare coerente con essa.
- **Emendamenti:** solo su richiesta esplicita dell'utente, tramite `/speckit-constitution`, con
  Sync Impact Report e voce in `PROJECT_DOCUMENTATION.md`.
- **Versionamento semantico:**
  - MAJOR: rimozione o ridefinizione incompatibile di un principio o della governance;
  - MINOR: nuovo principio o sezione, o regole ampliate in modo sostanziale;
  - PATCH: chiarimenti, formulazione, refusi.
- **Verifica di conformità:** ogni piano, analisi (`/speckit-analyze`) e revisione del codice MUST
  verificare il rispetto dei principi; ogni deroga MUST essere motivata e approvata dall'utente.

**Version**: 1.1.1 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21

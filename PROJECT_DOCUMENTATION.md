# Valanghe — Documentazione di progetto

Applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.

Questo file raccoglie lo stato del progetto e il registro di **tutte** le modifiche: feature, bug fix e fix puntuali. Le regole per tenerlo aggiornato sono in [CLAUDE.md](CLAUDE.md).

## Stato del progetto

| Voce | Valore |
|---|---|
| Fase | Setup completato, constitution v1.1.1 (nessun codice applicativo) |
| Stack | Backend .NET 10 (REST, monolite DDD a layer) · PostgreSQL (EF Core) · Frontend React + Vite + TypeScript |
| Test | xUnit + Testcontainers + test di architettura (backend); Vitest + Testing Library + Playwright (frontend) |
| Metodologia | Spec-Driven Development con GitHub Spec Kit v1.5.1 + TDD (red → green → refactor) imposto da Probity |
| Estensioni Spec Kit | `git` (branching per feature), `bug` (triage dei bug) |
| Script Spec Kit | `sh` (Git Bash) |
| Enforcement TDD | Probity `@nizos/probity` 1.10.1 (hook `PreToolUse`), config in `probity.config.ts` |
| Requisiti | Node ≥ 22; CLI `claude` autenticata per il validatore TDD |

### Dove si trova cosa

- `specs/<NNN-nome>/`: spec, piano e task di ogni feature
- `.specify/bugs/<slug>/`: analisi, fix e verifica di ogni bug
- `.specify/memory/constitution.md`: principi del progetto
- `.claude/skills/speckit-*`: comandi Spec Kit per Claude Code
- `probity.config.ts`: regole Probity (TDD e divieto di scrivere file da shell)
- `.claude/settings.json`: hook di Claude Code che attivano Probity
- `.claude/hooks/probity-powershell.mjs`: ponte che sottopone a Probity anche i comandi PowerShell

## Registro modifiche

Le voci più recenti vanno in cima. Formato:

```
### AAAA-MM-GG — <titolo breve>
- **Tipo:** Feature | Bug fix | Fix puntuale | Setup
- **Riferimenti:** specs/<NNN-nome>/ oppure .specify/bugs/<slug>/ · branch `<nome>` (se presenti)
- **Cosa:** cosa è cambiato
- **Perché:** motivazione
- **File principali:** elenco dei file o delle cartelle toccate
```

### 2026-12-21 — Spec della feature 001: scheletro del progetto
- **Tipo:** Feature (fase di specifica)
- **Riferimenti:** `specs/001-project-skeleton/` · branch `001-project-skeleton`
- **Cosa:** scritta la specifica dello scheletro funzionante: database, backend e frontend avviabili con un solo comando; controllo di stato del backend con verifica del database; pagina iniziale con disclaimer e stato del servizio; un comando per tutti i test, compresi i test di architettura. Chiariti con l'utente tre punti: database incluso, avvio con un comando, CI rinviata a una feature separata.
- **Perché:** è la base da cui partiranno tutte le feature sui bollettini. Non contiene ancora codice: il prossimo passo è `/speckit-plan`.
- **File principali:** `specs/001-project-skeleton/spec.md`, `specs/001-project-skeleton/checklists/requirements.md`, `.specify/feature.json`

### 2026-12-21 — Niente firma di Claude nei commit
- **Tipo:** Fix puntuale
- **Riferimenti:** —
- **Cosa:** rimossa la riga `Co-Authored-By` di Claude dal commit iniziale (ora `794062c`); aggiunte in `CLAUDE.md` la regola che vieta attribuzioni a Claude in commit e pull request e la convenzione dei messaggi di commit (italiano, prefisso convenzionale).
- **Perché:** richiesta dell'utente.
- **File principali:** `CLAUDE.md`

### 2026-12-21 — Constitution v1.1.1: eccezione per le migrazioni EF Core
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md` (Principio IV)
- **Cosa:** ammessi `dotnet ef migrations add` e `dotnet ef migrations remove` come unica eccezione al divieto di generare file dalla shell. Le migrazioni non si modificano a mano; le entità che le originano seguono il TDD; ogni migrazione ha test di integrazione su PostgreSQL. Aggiornato `CLAUDE.md`.
- **Perché:** decisione dell'utente. Le migrazioni sono codice generato, che non ha senso scrivere in TDD, e scriverle a mano sarebbe lento e soggetto a errori.
- **File principali:** `.specify/memory/constitution.md`, `CLAUDE.md`

### 2026-12-21 — Constitution v1.1.0: stack e architettura
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md`
- **Cosa:**
  - Aggiunto il Principio VII "Architettura Domain-Driven a layer": monolite, layer Api (Controllers, Dtos) → Application (Services, porte) → Domain ← Infrastructure (Persistence, Repositories, Sources, Ingestion), modello anemico vietato, bounded context Bulletins e Regions come cartelle, tempo iniettato, test di architettura.
  - Aggiunta la sezione "Stack tecnologico": .NET 10, PostgreSQL con EF Core, React + Vite + TypeScript, xUnit/Testcontainers, Vitest/Playwright, monorepo `backend/` + `frontend/`; identificatori in inglese.
  - Esteso il Principio IV: vietato lo scaffolding da shell (`dotnet new`, generatori); i file di progetto si scrivono con `Write`.
  - Aggiornato `CLAUDE.md` di conseguenza.
- **Perché:** decisioni prese con l'utente prima della prima feature. Il backend è separato per mostrare competenze .NET e DDD; il monolite evita complessità non necessarie.
- **Decisione aperta:** come generare le migrazioni EF Core senza usare la shell (risolta nella v1.1.1).
- **File principali:** `.specify/memory/constitution.md`, `CLAUDE.md`, `PROJECT_DOCUMENTATION.md`

### 2026-12-21 — Constitution del progetto v1.0.0
- **Tipo:** Setup
- **Riferimenti:** `.specify/memory/constitution.md`
- **Cosa:** ratificata la prima constitution, con sei principi: TDD non negoziabile imposto da Probity; Clean Code nel refactor; Spec-Driven Development e registro delle modifiche; divieto di modificare file dalla shell; dati affidabili e trasparenti (fonte ufficiale, orario, validità, mai dati inventati, scala EAWS a 5 gradi); qualità da portfolio (WCAG 2.1 AA, responsive da 360 px, Core Web Vitals "buoni"). Aggiunte le sezioni su vincoli, quality gate e governance (emendamenti solo su richiesta dell'utente, versionamento semantico).
- **Perché:** fissare le regole che `/speckit-plan` e `/speckit-analyze` verificano in ogni feature. Lo stack resta da scegliere in `/speckit-plan`.
- **File principali:** `.specify/memory/constitution.md`

### 2026-12-18 — Enforcement del TDD con Probity
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:**
  - Installato Probity (`@nizos/probity` 1.10.1) come dipendenza di sviluppo, con un `package.json` minimo.
  - Configurato `enforceTdd` su tutti i file di codice e `forbidCommandPattern` per bloccare le scritture di file da shell.
  - Registrati gli hook `PreToolUse` in `.claude/settings.json`.
  - Aggiunto un ponte per lo strumento PowerShell, che Probity non intercetta nativamente.
  - Aggiornato `CLAUDE.md` con tre regole: red → green → refactor per ogni task, divieto assoluto di modificare file da shell, principi del Clean Code obbligatori nel refactor. Aggiunto `node_modules/` al `.gitignore`.
- **Perché:** imporre il TDD in modo verificabile e non aggirabile, e garantire la qualità del codice nella fase di refactor.
- **Verifica:**
  - 22 casi simulati passati: comandi vietati bloccati, comandi leciti consentiti, sia in Bash sia in PowerShell.
  - Hook dal vivo: `tee` e `Set-Content` bloccati.
  - Il 2026-12-21, dopo `claude auth login`, verificato il validatore TDD: la scrittura di `src/sum.ts` senza test è stata bloccata dal vivo per assenza della fase Red; la scrittura di un nuovo test (`src/sum.test.ts`, simulata) è consentita.
- **File principali:** `package.json`, `package-lock.json`, `probity.config.ts`, `.claude/settings.json`, `.claude/hooks/probity-powershell.mjs`, `CLAUDE.md`, `.gitignore`

### 2026-12-18 — Regole di workflow e registro modifiche
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:** aggiunto `CLAUDE.md`, che impone Spec Kit per feature e bug fix ed esonera dalla spec i fix puntuali; creato questo file come registro di tutte le modifiche; installata l'estensione Spec Kit `bug` (v1.0.2).
- **Perché:** rendere tracciabile ogni modifica e tenere le feature e i bug fix sotto un processo guidato da specifiche.
- **File principali:** `CLAUDE.md`, `PROJECT_DOCUMENTATION.md`, `.specify/extensions/bug/`, `.claude/skills/speckit-bug-*`

### 2026-12-18 — Setup iniziale del progetto
- **Tipo:** Setup
- **Riferimenti:** —
- **Cosa:** inizializzato il repository git (branch `main`); aggiornata la CLI Specify da 0.1.13 alla release v1.5.1, presa dal repository ufficiale; inizializzato Spec Kit con integrazione Claude Code, script `sh` ed estensione `git`; aggiunto `.gitignore`.
- **Perché:** predisporre il progetto allo Spec-Driven Development. La vecchia CLI non riusciva più a scaricare i template.
- **File principali:** `.specify/`, `.claude/skills/`, `.gitignore`

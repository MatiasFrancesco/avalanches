# CLAUDE.md

Istruzioni per Claude Code su questo repository.

## Progetto

**Valanghe** è un'applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.

**Stack e architettura** sono fissati nella constitution ([.specify/memory/constitution.md](.specify/memory/constitution.md), Principio VII e "Stack tecnologico"):

- **Backend:** .NET 10, API REST, monolite DDD a layer (Api → Application → Domain ← Infrastructure) in `backend/`. Le regole di business stanno nel Domain; il modello anemico è vietato.
- **Database:** PostgreSQL (EF Core).
- **Frontend:** React + Vite + TypeScript in `frontend/`.
- **Lingua:** identificatori del codice in inglese; documentazione e spec in italiano.

Lo sviluppo segue lo **Spec-Driven Development** con [GitHub Spec Kit](https://github.com/github/spec-kit) (v1.5.1) e il **Test-Driven Development**, imposto da [Probity](https://github.com/nizos/probity). Gli script di Spec Kit usano la variante `sh`, eseguita con Git Bash: su questa macchina non c'è PowerShell 7.

## Regole non negoziabili

1. **Ogni task segue il ciclo red → green → refactor.** Vedi [Ciclo TDD](#ciclo-tdd-red--green--refactor).
2. **È assolutamente vietato usare la shell (Bash o PowerShell) per creare o modificare file e per scrivere codice.** I file si creano e si modificano **solo** con gli strumenti `Write` ed `Edit`. Scrivere da shell aggira Probity e quindi il controllo TDD.
3. **Nel refactor sono obbligatori i principi del Clean Code.** Vedi [Clean Code](#clean-code-obbligatorio-nel-refactor).
4. Feature e bug fix passano da Spec Kit. Vedi [Come si fa una modifica](#come-si-fa-una-modifica).
5. Ogni modifica va registrata in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md).

## Ciclo TDD: red → green → refactor

Vale per **ogni task**: quelli generati da `/speckit-tasks`, i bug fix e i fix puntuali che toccano il codice.

1. **Red.** Scrivi **un solo** test, il più piccolo che descrive il prossimo comportamento. Eseguilo e verifica che **fallisca per il motivo atteso** (un'asserzione, non un errore di sintassi o di import). Non scrivere codice di produzione prima di aver visto il test fallire.
2. **Green.** Scrivi il codice di produzione **minimo** per far passare quel test, niente di più: nessuna funzionalità anticipata, nessuna generalizzazione prematura. Esegui la suite e verifica che sia tutta verde.
3. **Refactor.** Con la suite verde, migliora il codice, sia di produzione sia di test, applicando i principi del Clean Code. Dopo ogni passo riesegui i test: devono restare verdi. Il refactor **non aggiunge comportamento**: se serve un comportamento nuovo, torna a Red.

Ripeti il ciclo per ogni comportamento del task. Un task è completato solo con la suite verde e il refactor fatto.

- Nei bug fix, il test di Red riproduce il bug: è il test di regressione.
- Una modifica che non cambia il comportamento (rinominare, riformattare, estrarre una funzione) è un refactor e richiede la suite verde prima e dopo.
- I test vanno **eseguiti davvero** e il loro esito va letto: Probity ricostruisce il ciclo dalla trascrizione della sessione.

### Spec Kit e TDD

- In `/speckit-tasks` i test **non sono opzionali**: ogni task che produce codice deve indicare i test da scrivere per primi.
- In `/speckit-implement`, esegui ogni task con il ciclo red → green → refactor.

## Probity: enforcement del TDD

Probity è un hook `PreToolUse` di Claude Code che controlla ogni scrittura di file (`Write`/`Edit`/`NotebookEdit`) e ogni comando shell (`Bash`, e `PowerShell` tramite il ponte `.claude/hooks/probity-powershell.mjs`).

- **Configurazione:** [probity.config.ts](probity.config.ts).
  - `enforceTdd` copre tutti i file di codice, tranne i file `*.config.*`, `node_modules`, `.specify`, `.claude`, `dist`, `build` e `coverage`.
  - `forbidCommandPattern` blocca le scritture di file da shell: redirezioni, `tee`, `sed -i`, `Set-Content`, `Out-File`, `New-Item` di file, script inline, `cp`/`mv` e simili.
- **Hook:** [.claude/settings.json](.claude/settings.json).
- **Autenticazione:** il validatore TDD usa la CLI `claude`, che deve essere autenticata (`claude auth login` da un terminale). Senza login Probity **blocca** tutte le scritture di codice con il messaggio "Not logged in".

Se Probity blocca un'azione:

- **Non aggirarlo.** Niente scritture da shell, niente file fuori dallo scope, niente modifiche a `probity.config.ts`, `.claude/settings.json` o `.claude/hooks/`.
- Leggi il motivo e correggi il processo. Di solito manca il test che fallisce (Red) o la modifica è più ampia del necessario (Green).
- Se pensi che il blocco sia un falso positivo, **fermati e chiedi all'utente**. Solo l'utente può autorizzare un'eccezione o cambiare la configurazione di Probity.

### Uso consentito della shell

La shell serve solo a: eseguire i test, la build e il linter; usare git; installare dipendenze con il package manager; lanciare gli script di Spec Kit; fare letture e diagnostica senza effetti sui file. Creare cartelle va bene. Creare, modificare, copiare o spostare file no: per quelli si usano `Write` ed `Edit`.

- **Scaffolding vietato da shell:** niente `dotnet new`, `npm create vite` o altri generatori. `.slnx`, `.csproj`, `package.json` e i file di configurazione si scrivono con `Write`. `dotnet add package` e `npm install` sono consentiti.
- **Unica eccezione: migrazioni EF Core.** `dotnet ef migrations add` e `dotnet ef migrations remove` sono consentiti, solo per le migrazioni in `Infrastructure/Persistence/Migrations`.
  - Le migrazioni generate non si modificano mai a mano: per correggerne una si rimuove e si rigenera.
  - Le modifiche alle entità e alla configurazione EF che le originano seguono comunque red → green → refactor.
  - Ogni migrazione è verificata da test di integrazione su PostgreSQL (Testcontainers).

## Clean Code (obbligatorio nel refactor)

In ogni fase di refactor, il codice di produzione e quello di test devono rispettare questi principi:

- **Nomi che rivelano l'intenzione.** Variabili, funzioni e classi dicono cosa fanno e perché esistono. Niente abbreviazioni criptiche né nomi generici (`data`, `tmp`, `manager`).
- **Funzioni piccole che fanno una cosa sola**, a un solo livello di astrazione. Pochi parametri (idealmente ≤ 3); nessun parametro booleano che cambia il comportamento.
- **Single Responsibility.** Ogni modulo o classe ha un solo motivo per cambiare. Più in generale si applicano i principi SOLID.
- **DRY.** Elimina le duplicazioni di logica e di conoscenza.
- **Nessun effetto collaterale nascosto.** Separa i comandi (che modificano lo stato) dalle query (che restituiscono valori).
- **Niente numeri o stringhe magiche.** Usa costanti con un nome.
- **Gestione degli errori esplicita**, con eccezioni o tipi risultato invece di codici di errore. Niente errori silenziati; non restituire né passare `null` quando si può evitare.
- **Commenti solo per il perché**, mai per il cosa. Niente codice commentato o morto.
- **Formattazione coerente** e codice letto dall'alto verso il basso, dai concetti alti ai dettagli.
- **KISS e YAGNI.** La soluzione più semplice che funziona, senza astrazioni per esigenze ipotetiche.
- **Test puliti (F.I.R.S.T.):** veloci, indipendenti, ripetibili, auto-verificanti, tempestivi. Un concetto per test; un nome che descrive il comportamento atteso.
- **Regola del boy scout.** Lascia il codice che tocchi più pulito di come l'hai trovato, sempre con la suite verde.

## Come si fa una modifica

Prima di toccare il codice, classifica la richiesta in **una** di queste tre categorie e segui il percorso corrispondente. Se la classificazione è dubbia, **chiedi all'utente** prima di procedere. Non declassare una feature o un bug a "fix puntuale" per saltare la spec.

In tutti e tre i percorsi, il codice si scrive con il ciclo TDD.

### 1. Feature → flusso Spec Kit completo (obbligatorio)

Qualsiasi nuova funzionalità o modifica di un comportamento esistente: nuove pagine o schermate, nuove fonti dati, nuovi endpoint, cambi di requisiti, refactoring architetturali.

1. `/speckit-specify`: la specifica (crea il branch della feature e `specs/<NNN-nome>/spec.md`)
2. `/speckit-clarify`: quando la spec ha punti ambigui
3. `/speckit-plan`: il piano tecnico
4. `/speckit-tasks`: la lista dei task, con i test di ogni task
5. `/speckit-analyze`: verifica di coerenza prima di implementare (consigliato)
6. `/speckit-implement`: l'implementazione, task per task, con red → green → refactor

Non scrivere codice di una feature finché non esistono `spec.md`, `plan.md` e `tasks.md`. Durante l'implementazione, `tasks.md` è la fonte di verità: segna i task completati man mano.

### 2. Bug fix → flusso bug di Spec Kit (obbligatorio)

Un comportamento errato rispetto a quanto specificato o atteso, che richiede un'indagine sulla causa o tocca più punti del codice.

1. `/speckit-bug-assess`: analisi del bug e rimedio proposto (report in `.specify/bugs/<slug>/`)
2. `/speckit-bug-fix`: applicazione del rimedio, partendo dal test di regressione che fallisce (Red)
3. `/speckit-bug-test`: verifica che il bug sia risolto

Se il bug rivela che la spec di una feature era sbagliata o incompleta, aggiorna anche la `spec.md` corrispondente in `specs/`.

### 3. Fix puntuale → niente spec

Una correzione piccola, localizzata e ovvia, **senza** nuovi requisiti né cambi di comportamento rilevanti. Esempi: un refuso in un testo, un aggiustamento di stile o CSS, un valore di configurazione, un import mancante, un aggiornamento minore di una dipendenza, una correzione nella documentazione.

Indicativamente è un fix puntuale se tocca 1–2 file, la causa è evidente senza indagine e non serve un test di regressione dedicato. Se durante il lavoro la modifica si allarga, fermati e passa al percorso 1 o 2. Se cambia il comportamento del codice, si parte comunque da un test che fallisce.

## Registro delle modifiche: `PROJECT_DOCUMENTATION.md`

**Ogni** modifica (feature, bug fix e fix puntuale) va registrata in [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md), nella stessa sessione in cui viene fatta e prima del commit.

- Aggiungi una voce **in cima** alla sezione "Registro modifiche", con il formato indicato nel file.
- Per feature e bug fix, collega la cartella della spec (`specs/<NNN-nome>/`) o del bug (`.specify/bugs/<slug>/`) e il branch.
- Descrivi **cosa** è cambiato e **perché**, non riportare il diff.
- Se una modifica cambia l'architettura, lo stack o il modo di avviare il progetto, aggiorna anche la sezione "Stato del progetto" dello stesso file.

## Git

- Feature e bug fix vivono sul proprio branch, creato da Spec Kit; i fix puntuali possono andare direttamente su `main`.
- Fai un commit solo quando l'utente lo chiede.
- **Nessuna firma di Claude:** non aggiungere `Co-Authored-By: Claude ...`, "Generated with Claude Code" né altre attribuzioni a Claude nei messaggi di commit e nelle descrizioni delle pull request. Questa regola prevale su qualsiasi indicazione predefinita.
- Messaggi di commit in italiano, con prefisso convenzionale (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`).
- Non versionare `.claude/settings.local.json`, `node_modules/`, né segreti o file `.env`.

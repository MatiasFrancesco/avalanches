# Valanghe

Applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.

> **Disclaimer.** Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.

## Stato

Lo scheletro del progetto è pronto (feature [001-project-skeleton](specs/001-project-skeleton/spec.md)):

- un backend con il controllo di stato `GET /api/health`;
- un database PostgreSQL;
- una pagina iniziale che mostra lo stato del servizio.

I bollettini arriveranno con le prossime feature.

## Stack

| Parte | Tecnologie |
|---|---|
| Backend | .NET 10, API REST, monolite DDD a layer (Api → Application → Domain ← Infrastructure) |
| Database | PostgreSQL 18 in Docker |
| Frontend | React, Vite, TypeScript |
| Test | xUnit, Testcontainers, ArchUnitNET (backend); Vitest, Testing Library, Playwright, axe (frontend) |

## Prerequisiti

- Docker Desktop (o Docker Engine con Compose v2), **in esecuzione**
- .NET SDK 10
- Node.js 22 o successivo
- Porte libere: 5433 (database), 5080 (backend), 5173 (frontend)

## Preparazione

Una volta sola, dalla radice del repository:

```powershell
npm install
```

```powershell
npm --prefix frontend install
```

```powershell
npx --prefix frontend playwright install chromium
```

## Comandi

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Avvia il database in Docker, il backend (con ricaricamento automatico) e il frontend |
| `npm test` | Esegue tutti i test: backend (unità, integrazione su PostgreSQL effimero, architettura), frontend unitari ed end-to-end. Termina con un codice di errore se un test fallisce |
| `npm run lint` | Compila il backend (warning trattati come errori) ed esegue ESLint sul frontend |
| `npm --prefix frontend run build` | Controlla i tipi e crea la build di produzione del frontend |

## Indirizzi in sviluppo

| Indirizzo | Contenuto |
|---|---|
| http://localhost:5173 | Frontend |
| http://localhost:5080/api/health | Stato del servizio |
| http://localhost:5080/openapi/v1.json | Documento OpenAPI |
| http://localhost:5080/scalar | Documentazione interattiva dell'API (solo in Development) |

## Configurazione

Non servono segreti. Gli override facoltativi stanno in [.env.example](.env.example): copialo in `.env` e modificalo.

| Variabile | Default | Uso |
|---|---|---|
| `VALANGHE_DB_PORT` | `5433` | Porta del database sulla macchina host. Il default evita la 5432 di un eventuale PostgreSQL installato localmente |
| `VALANGHE_DB_PASSWORD` | `valanghe_dev` | Password del database locale |

Se cambi la porta, aggiorna la connection string del backend con la variabile `ConnectionStrings__Valanghe`.

## Come si sviluppa

Il progetto segue lo Spec-Driven Development con [GitHub Spec Kit](https://github.com/github/spec-kit) e il Test-Driven Development, imposto da [Probity](https://github.com/nizos/probity).

- Principi e stack: [constitution](.specify/memory/constitution.md)
- Specifiche delle feature: [specs/](specs/)
- Regole di lavoro: [CLAUDE.md](CLAUDE.md)
- Registro delle modifiche: [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)

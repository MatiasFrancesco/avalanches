# Valanghe

Applicazione da portfolio che mostra in tempo reale i bollettini valanghe in Europa.

> **Disclaimer.** Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.

## Stato

La pagina principale è un pianificatore di uscite (feature [002-route-avalanche-risk](specs/002-route-avalanche-risk/spec.md) e [003-path-builder-layout](specs/003-path-builder-layout/spec.md)):

- si sceglie la data, oggi o domani, e si vede il bollettino valanghe ufficiale;
- si costruisce il percorso a tappe: cliccando sulla mappa, cercando un luogo per nome o scrivendo le coordinate. Basta anche la sola tastiera;
- l'app confronta quota, esposizione e pendenza di ogni tratto con il bollettino ed evidenzia i tratti critici o da valutare, spiegando perché;
- elenca l'attrezzatura: il kit obbligatorio (ARTVA, pala, sonda) e i suggerimenti motivati dai problemi valanghivi incontrati;
- salva i percorsi con un nome, per riaprirli in seguito. Restano solo nel browser in cui si salvano.

Zona coperta: Tirolo, Alto Adige e Trentino (Euregio). La valutazione considera solo il terreno su cui passa il percorso, non i pendii sovrastanti.

Lo scheletro (backend, database, stato del servizio) viene dalla feature [001-project-skeleton](specs/001-project-skeleton/spec.md).

## Stack

| Parte | Tecnologie |
|---|---|
| Backend | .NET 10, API REST, monolite DDD a layer (Api → Application → Domain ← Infrastructure) |
| Database | PostgreSQL 18 in Docker, EF Core |
| Frontend | React, Vite, TypeScript, HeroUI v3, Tailwind CSS 4, Leaflet |
| Test | xUnit, Testcontainers, ArchUnitNET (backend); Vitest, Testing Library, Playwright, axe (frontend) |

## Prerequisiti

- Docker Desktop (o Docker Engine con Compose v2), **in esecuzione**
- .NET SDK 10
- Node.js 22 o successivo
- Porte libere: 5433 (database), 5080 (backend), 5173 (frontend)
- Accesso a Internet quando si avvia e si usa l'app, per le [fonti dei dati](#fonti-dei-dati). I test automatici non chiamano le fonti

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

Solo per creare o rimuovere migrazioni del database serve anche lo strumento `dotnet-ef`:

```powershell
dotnet tool restore
```

In sviluppo le migrazioni si applicano da sole all'avvio del backend. Al primo avvio il backend scarica le micro-regioni e il bollettino: può servire circa un minuto.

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
| http://localhost:5080/api/outing-dates | Date dell'uscita con il relativo bollettino |
| http://localhost:5080/openapi/v1.json | Documento OpenAPI |
| http://localhost:5080/scalar | Documentazione interattiva dell'API (solo in Development) |

## Configurazione

L'app si avvia senza segreti. Solo la ricerca dei luoghi per nome richiede una chiave gratuita di [Geoapify](https://www.geoapify.com/). Salvala fuori dal repository, poi riavvia il backend:

```powershell
dotnet user-secrets set "Sources:Geoapify:ApiKey" "<la-tua-chiave>" --project backend/src/Valanghe.Api
```

Senza chiave la pagina avvisa che la ricerca non è disponibile. Coordinate, mappa e valutazione funzionano comunque.

Gli override facoltativi del database stanno in [.env.example](.env.example): copialo in `.env` e modificalo.

| Variabile | Default | Uso |
|---|---|---|
| `VALANGHE_DB_PORT` | `5433` | Porta del database sulla macchina host. Il default evita la 5432 di un eventuale PostgreSQL installato localmente |
| `VALANGHE_DB_PASSWORD` | `valanghe_dev` | Password del database locale |

Se cambi la porta, aggiorna la connection string del backend con la variabile `ConnectionStrings__Valanghe`.

Il backend legge le impostazioni da [appsettings.json](backend/src/Valanghe.Api/appsettings.json). Ognuna si può sostituire con una variabile d'ambiente:

| Variabile | Default | Uso |
|---|---|---|
| `Sources__Euregio__BaseUrl` | `https://static.avalanche.report/bulletins/` | Da dove si scaricano i bollettini |
| `Sources__Euregio__Language` | `it` | Lingua dei bollettini |
| `Sources__EawsRegions__BaseUrl` | repository EAWS su GitLab, `v9.6.0` | Da dove si scaricano i confini delle micro-regioni |
| `Sources__EawsRegions__DataVersion` | `v9.6.0` | Versione dei confini: va cambiata insieme all'indirizzo |
| `Sources__EawsRegions__RegionPrefixes__0`, `__1`, … | `AT-02`, `AT-07`, `IT-32-BZ`, `IT-32-TN` | Regioni coperte |
| `Sources__Geoapify__ApiKey` | vuota | Chiave per la ricerca dei luoghi, in alternativa a `dotnet user-secrets` |
| `Sources__Geoapify__BaseUrl` | `https://api.geoapify.com/v1/` | Servizio di ricerca dei luoghi |
| `Sources__Geoapify__Language` | `it` | Lingua dei risultati |
| `Sources__Geoapify__ResultLimit` | `5` | Numero massimo di risultati |
| `Sources__Geoapify__PreferredArea` | `10.0,45.6,13.0,47.8` | Area i cui luoghi compaiono per primi (ovest, sud, est, nord) |
| `Terrain__TileUrlTemplate` | `https://tiles.mapterhorn.com/{z}/{x}/{y}.webp` | Modello del terreno |
| `Terrain__Zoom` | `14` | Livello di dettaglio del terreno |
| `Terrain__CacheSizeTiles` | `64` | Numero massimo di tile del terreno in memoria |
| `Ingestion__Interval` | `00:15:00` | Ogni quanto si cercano nuovi bollettini |
| `Http__TimeoutSeconds` | `10` | Tempo massimo di attesa verso le fonti |

## Fonti dei dati

| Dati | Fonte | Attribuzione o licenza |
|---|---|---|
| Bollettini valanghe | [avalanche.report](https://avalanche.report), Euregio Tirolo – Alto Adige – Trentino | CC BY 4.0 |
| Confini delle micro-regioni | [EAWS](https://gitlab.com/eaws/eaws-regions) | Vedi il repository della fonte |
| Quota, pendenza ed esposizione | [Mapterhorn](https://mapterhorn.com) | © Mapterhorn e fonti indicate |
| Ricerca dei luoghi | [Geoapify](https://www.geoapify.com/), solo con la chiave | Powered by Geoapify, © contributori OpenStreetMap |
| Mappa di sfondo | [OpenTopoMap](https://opentopomap.org) | Dati: © contributori OpenStreetMap, SRTM. Stile: © OpenTopoMap (CC-BY-SA) |

L'app mostra le attribuzioni sulla mappa, sotto le tappe e sotto la valutazione. Se una fonte dei bollettini non risponde, si continua a usare l'ultimo bollettino salvato finché è valido.

## Come si sviluppa

Il progetto segue lo Spec-Driven Development con [GitHub Spec Kit](https://github.com/github/spec-kit) e il Test-Driven Development, imposto da [Probity](https://github.com/nizos/probity).

- Principi e stack: [constitution](.specify/memory/constitution.md)
- Specifiche delle feature: [specs/](specs/)
- Regole di lavoro: [CLAUDE.md](CLAUDE.md)
- Registro delle modifiche: [PROJECT_DOCUMENTATION.md](PROJECT_DOCUMENTATION.md)

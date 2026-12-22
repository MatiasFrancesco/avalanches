# Data Model: Scheletro del progetto (001-project-skeleton)

Questa feature non ha dati di dominio né persistenza: l'unica entità è lo **stato del sistema**, calcolato a ogni richiesta e mai salvato. Non appartiene al Domain (Bulletins, Regions): è un concetto operativo, che vive nell'Api come DTO e nel frontend come modello di vista.

## Stato del sistema (backend): `HealthReportDto`

| Campo | Tipo | Regole |
|---|---|---|
| `status` | `HealthStatus` | Stato complessivo: il peggiore tra quelli dei componenti. |
| `checkedAt` | data-ora UTC (ISO 8601) | Istante della verifica, letto dal `TimeProvider` iniettato. |
| `components` | lista di `HealthComponentDto` | Un elemento per controllo registrato; oggi solo `database`. Mai vuota. |

## Componente verificato: `HealthComponentDto`

| Campo | Tipo | Regole |
|---|---|---|
| `name` | stringa | Identificativo stabile in inglese, kebab-case (`database`). |
| `status` | `HealthStatus` | Esito del singolo controllo. Un timeout vale `unhealthy`. |

Il DTO non contiene messaggi di eccezione, durate, versioni né stringhe di connessione (Assumption della spec: nessuna informazione sensibile).

## `HealthStatus`

Valori serializzati in minuscolo: `healthy`, `degraded`, `unhealthy`. Ordine di gravità: `healthy` < `degraded` < `unhealthy`.

| Stato complessivo | Codice HTTP |
|---|---|
| `healthy`, `degraded` | 200 |
| `unhealthy` | 503 |

`degraded` non è prodotto da nessun controllo di questa feature, ma appartiene al modello standard dei health check di .NET, quindi il mapping lo prevede.

## Stato del servizio (frontend): `SystemStatusView`

Modello di vista ricavato dalla risposta di `GET /api/health`. È un'unione discriminata su `kind`:

| `kind` | Quando | Dati aggiuntivi |
|---|---|---|
| `checking` | Richiesta in corso | — |
| `operational` | Risposta valida con `status = healthy` | — |
| `impaired` | Risposta valida con `status` `degraded` o `unhealthy` (200 o 503) | `affectedComponents`: nomi dei componenti non `healthy` |
| `unavailable` | Errore di rete, timeout (5 s), codice HTTP diverso da 200/503, corpo non valido | — |

Transizioni: `checking` → uno tra `operational`, `impaired`, `unavailable`. Non ci sono altre transizioni: lo stato si legge una volta all'apertura della pagina, senza polling.

I testi mostrati per ogni stato sono definiti in [contracts/ui-home.md](./contracts/ui-home.md).

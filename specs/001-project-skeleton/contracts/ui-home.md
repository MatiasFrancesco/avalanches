# Contratto UI: pagina iniziale

Contratto osservabile della pagina iniziale (`/`), su cui si basano i test di componente e i test end-to-end. I testi sono in italiano (`<html lang="it">`).

## Struttura e ruoli

| Elemento | Ruolo / elemento | Contenuto |
|---|---|---|
| Intestazione | `banner` (`<header>`) con un titolo di livello 1 | "Valanghe" |
| Contenuto principale | `main` | Regione dello stato del servizio |
| Stato del servizio | `role="status"`, `aria-live="polite"` | Uno dei messaggi della tabella sotto |
| Disclaimer | testo sempre visibile, fuori dalla regione di stato | vedi sotto |

Il titolo del documento (`<title>`) è "Valanghe".

## Disclaimer (FR-010)

> Progetto dimostrativo: non sostituisce i bollettini valanghe ufficiali. Prima di ogni attività in montagna consulta sempre il bollettino del servizio valanghe competente.

## Messaggi di stato (FR-011, FR-012)

| `SystemStatusView.kind` | Testo principale | Dettaglio |
|---|---|---|
| `checking` | "Verifica dello stato del servizio in corso…" | — |
| `operational` | "Servizio operativo" | — |
| `impaired` | "Servizio con problemi" | Una riga per componente coinvolto, es. "Database non raggiungibile" |
| `unavailable` | "Servizio non disponibile al momento" | "Riprova più tardi." |

- **Nomi dei componenti:** tradotti per l'utente (`database` → "Database"). Un nome sconosciuto si mostra così come arriva, senza far fallire la pagina.
- **Icona di stato:** facoltativa e decorativa (`aria-hidden="true"`). Il colore non è mai l'unico veicolo dell'informazione.
- **Dettagli tecnici:** nessuno a schermo (niente codici HTTP, stack trace o URL).

## Requisiti trasversali (FR-013, Principio VI)

- **Layout:** nessuno scorrimento orizzontale a 360 px di larghezza.
- **Tastiera:** tutti i contenuti raggiungibili; focus sempre visibile.
- **Contrasto:** testo ≥ 4.5:1.
- **Accessibilità:** nessuna violazione axe di gravità `serious` o `critical`.

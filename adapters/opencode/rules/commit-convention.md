# Convenzione commit

I messaggi di commit del progetto seguono **Conventional Commits** con descrizione **business-friendly in italiano**.

## Formato

```text
< tipo >(< ambito >): < descrizione >
```

- **tipo**: obbligatorio, uno dei valori ammessi sotto.
- **ambito**: opzionale ma consigliato; indica l'area del prodotto toccata (es. `report`, `login`, `ordini`).
- **descrizione**: in italiano, imperativo, minuscolo, senza punto finale, massimo ~72 caratteri. Spiega il valore per business o team.

Corpo (opzionale), separato da una riga vuota: contesto e motivazione in italiano. Footer (opzionale): `Rif. <ticket>` o `Breaking: <motivo>`.

## Tipi ammessi

| Tipo | Uso | Esempio |
| --- | --- | --- |
| `feat` | Nuova funzionalità visibile agli utenti | `feat(report): aggiunta esportazione mensile in PDF` |
| `fix` | Correzione di un difetto | `fix(login): gestito nuovo tentativo dopo sessione scaduta` |
| `docs` | Solo documentazione | `docs(readme): aggiunte istruzioni di configurazione iniziale` |
| `refactor` | Riorganizzazione senza cambi di comportamento | `refactor(ordini): estratto calcolo totali in servizio dedicato` |
| `test` | Aggiunta o modifica di test | `test(ordini): coperto calcolo sconti con quantità zero` |
| `chore` | Manutenzione, dipendenze, pulizia | `chore(dipendenze): aggiornata libreria di validazione` |
| `perf` | Miglioramento di prestazioni | `perf(liste): ridotta attesa di caricamento fatture` |
| `style` | Formattazione senza logica | `style(ordini): uniformato formattazione del modulo` |
| `build` | Sistema di build o dipendenze | `build(progetto): aggiornata configurazione di compilazione` |
| `ci` | Pipeline e automazioni | `ci(deploy): aggiunto controllo su test automatici` |

## Esempi completi

```text
feat(pagamenti): aggiunto pagamento con carta salvata nel profilo

Riduce i passaggi al checkout; la carta resta gestita dal provider di pagamento.
Rif. ABC-142
```

```text
fix(fatturazione): corretta data di scadenza per note di credito

La data veniva calcolata sul giorno corrente invece che sulla data del documento.
Rif. ABC-201
```

## Esempi da evitare

```text
update
fix bug
wip
modifiche varie
Refactor OrdersService and add helper
```

Commit generici o in inglese non sono conformi allo standard aziendale.

## Come verificare

- Rileggi l'elenco `git log --oneline` prima di aprire la pull request.
- Titolo della pull request coerente con il commit principale.

# Verifica

Compila questo documento prima di dichiarare conclusa un'attività.

## Profilo

- Profilo scelto (`micro`, `feature` o `release`):
- Motivazione:

## Controlli automatici

| Controllo | Comando | Esito |
| --- | --- | --- |
| Build |  |  |
| Test |  |  |
| Lint |  |  |
| Check branch | `npx -y team-workflow check branch` |  |
| Check segreti | `npx -y team-workflow check secrets` |  |
| Check commit | `npx -y team-workflow check commit "<messaggio>"` |  |
| Check complessivo | `npx -y team-workflow check all --message "<messaggio>"` |  |
| Doctor (consigliato in release) | `npx -y team-workflow doctor` |  |

## Flussi core

- [ ] Il flusso principale funziona end-to-end.
- [ ] Gli stati caricamento, vuoto, successo ed errore sono verificati.
- [ ] I casi limite principali sono coperti o dichiarati.

## Regressioni

- [ ] I test esistenti passano.
- [ ] I moduli collegati continuano a funzionare.
- [ ] Nessuna modifica fuori scope nel diff.

## Sicurezza e dati

- [ ] Nessun segreto, credenziale o file temporaneo nel diff.
- [ ] `.env` e file sensibili sono esclusi da Git.
- [ ] Se cambiano dati: backup eseguito, migrazione e rollback previsti.

## Documentazione

- [ ] PRD, flusso utente o documentazione aggiornati se necessario.
- [ ] Decisioni non ovvie registrate nel decision-log, se richiesto.
- [ ] Lezioni riutilizzabili registrate nel learning-log a fine feature o release, se richiesto.

## Prova manuale

- Passi eseguiti:
- Risultato osservato:
- Limiti o rischi residui:

# Verifica

Compila questo documento prima di dichiarare conclusa un'attività.

## Controlli automatici

| Controllo | Comando | Esito |
| --- | --- | --- |
| Build |  |  |
| Test |  |  |
| Lint |  |  |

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
- [ ] Decisioni importanti registrate in `docs/decision-log.md`.
- [ ] Lezioni riutilizzabili registrate in `docs/learning-log.md`.

## Prova manuale

- Passi eseguiti:
- Risultato osservato:
- Limiti o rischi residui:

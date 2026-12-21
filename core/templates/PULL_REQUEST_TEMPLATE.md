## Obiettivo

<!-- Descrivi in italiano cosa cambia e il valore per il business o per il team. -->

## Profilo

<!-- Indica il profilo scelto: micro, feature o release. -->

## Cosa cambia

<!-- Elenco sintetico delle modifiche principali. -->

## Verifica

<!-- Comandi eseguiti, test, controlli deterministici, prove manuali ed esiti concreti. -->

## Rischi e limiti

<!-- Rischi residui, limiti noti, passi successivi. -->

## Checklist

- [ ] Profilo dichiarato (`micro`, `feature` o `release`) e coerente con il cambiamento
- [ ] Per funzionalità nuove: problema validato, PRD breve e flusso utente aggiornati
- [ ] Pianificazione completata prima delle modifiche e suddivisa in slice piccoli (non richiesta per `micro`)
- [ ] Diff riletto e circoscritto all'obiettivo
- [ ] Commenti al codice in italiano, chiari e aggiornati
- [ ] Commit in italiano nel formato Conventional Commits (vedi `commit-convention.md` del plugin)
- [ ] Build, test e lint passano (se presenti) con esito riportato
- [ ] Controlli deterministici eseguiti e riportati: `npx -y team-workflow check branch`, `check secrets`, `check commit`, `check all --message "<messaggio>"`
- [ ] Flussi core, regressioni e casi limite verificati
- [ ] Documentazione aggiornata se necessario
- [ ] Decisioni e lezioni registrate se rilevanti (log opzionali)
- [ ] Nessun file temporaneo, segreto o credenziale nel diff
- [ ] Se cambiano dati: backup, migrazione e rollback previsti
- [ ] Titolo della PR coerente con il commit principale

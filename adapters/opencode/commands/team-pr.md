---
description: Prepara verifica, commit e descrizione pull request
---

Usa la skill `team-workflow`, fasi "Verifica", "Revisione" e "Commit e pull request", e le linee guida globali Team Workflow.

Ambito: $ARGUMENTS

1. Dichiara o conferma il profilo adattivo scelto (`micro`, `feature`, `release`) e registralo nella verifica e nella PR.
2. Esegui i controlli disponibili del progetto e riporta comandi ed esiti.
3. Esegui i controlli deterministici e riporta l'esito: `npx -y team-workflow check branch`, `npx -y team-workflow check secrets`, `npx -y team-workflow check commit "<messaggio>"`, `npx -y team-workflow check all --message "<messaggio>"`; in release esegui anche `npx -y team-workflow doctor`. Correggi i fallimenti, non ignorarli.
4. Verifica flussi core, regressioni, sicurezza e assenza di segreti nel diff.
5. Proponi messaggio di commit Conventional in italiano.
6. Prepara titolo e descrizione della pull request con profilo, obiettivo, modifiche, verifica, rischi, limiti e checklist.
7. Non eseguire push né creare la pull request senza conferma esplicita.

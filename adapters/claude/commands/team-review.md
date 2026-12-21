---
description: Rivede il diff corrente con le regole Team Workflow
---

Usa la skill `team-workflow`, fase "Revisione", e le linee guida globali Team Workflow.

Ambito: $ARGUMENTS

1. Leggi il diff corrente e i file coinvolti.
2. Controlla il rispetto del profilo dichiarato (`micro`, `feature`, `release`) e della verifica prevista.
3. Controlla correttezza, codice morto, commenti in italiano, test, sicurezza, migrazioni e documentazione.
4. Verifica che l'esito dei controlli deterministici sia riportato, se disponibili (`check branch`, `check secrets`, `check commit`, `check all`).
5. Non modificare file: produci solo la revisione.
6. Elenca i problemi con gravità, percorso e riga, problema e correzione proposta.
7. Se non ci sono problemi, dillo esplicitamente con l'elenco dei controlli eseguiti.

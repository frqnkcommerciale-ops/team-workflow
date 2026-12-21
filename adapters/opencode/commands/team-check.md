---
description: Esegue i controlli deterministici della CLI e riporta l'esito
---

Usa la skill `team-workflow`, fase "Verifica", e le linee guida globali Team Workflow.

Ambito: $ARGUMENTS

Esegui i controlli deterministici di Team Workflow e riporta comando ed esito di ognuno:

1. `npx -y team-workflow context [--refresh]` per rilevare stack e comandi del progetto.
2. `npx -y team-workflow check branch` per verificare il branch dedicato.
3. `npx -y team-workflow check secrets` per verificare i segreti presenti nello stage Git.
4. `npx -y team-workflow check commit "<messaggio>"` se c'è un messaggio di commit da validare.
5. `npx -y team-workflow check all --message "<messaggio>"` per la verifica complessiva (`--message` opzionale se non c'è commit da validare).
6. `npx -y team-workflow doctor` per verificare l'installazione (consigliato in release).

Regole:

- Non modificare file in questa fase.
- I fallimenti dei check vanno corretti, non ignorati.
- Se un check non è applicabile, dichiaralo con il motivo.
- Chiudi con l'esito complessivo e l'elenco dei controlli eseguiti.

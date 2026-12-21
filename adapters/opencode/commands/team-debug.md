---
description: Avvia il debug sistematico di un bug o test rosso
---

Usa la skill `team-debug` e le linee guida globali Team Workflow.

Problema: $ARGUMENTS

Procedi così:

1. Dichiara il profilo adattivo scelto (`micro` per fix piccoli, `feature` per modifiche significative, `release` per dati o configurazione critica).
2. Riproduci il problema e scrivi il report Given-When-Then con l'evidenza.
3. Elenca le ipotesi ordinate per probabilità e le prove che le confermano.
4. Lavora su un bug alla volta e applica la correzione minima nel punto responsabile.
5. Non nascondere errori con fallback silenziosi.
6. Aggiungi un test di regressione quando possibile.
7. Dopo 3 tentativi falliti sulla stessa ipotesi, fermati e riporta cosa hai provato.
8. Prima di commit o pull request esegui `npx -y team-workflow check all --message "<messaggio>"` e riporta l'esito.

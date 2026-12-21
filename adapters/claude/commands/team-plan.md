---
description: Pianifica un'attività in slice piccoli senza modificare file
---

Usa la skill `team-workflow` e le linee guida globali Team Workflow.

Richiesta: $ARGUMENTS

Non modificare file in questa fase.

1. Dichiara il profilo adattivo scelto (`micro`, `feature` o `release`); nel dubbio scegli il profilo più alto.
2. Rileva automaticamente dal repository stack, comandi, struttura e convenzioni con `npx -y team-workflow context [--refresh]`.
3. Definisci obiettivo, approccio, file previsti, rischi e verifica prevista.
4. Suddividi il lavoro in slice verticali piccoli, ognuno con criteri di accettazione e verifica. Per il profilo `micro` basta obiettivo, comportamento atteso e verifica minima.
5. Indica le domande aperte o i dati mancanti.
6. Fermati e chiedi conferma prima di passare all'implementazione.

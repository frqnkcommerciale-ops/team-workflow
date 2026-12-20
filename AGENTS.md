# AGENTS.md: regole di lavoro

Queste regole valgono per ogni agente AI che lavora su `team-workflow`.

La fonte unica del comportamento globale è [`core/rules/GUIDELINES.md`](core/rules/GUIDELINES.md), insieme alle skill di `core/skills/` e alla [convenzione commit](core/rules/commit-convention.md). Il plugin è globale e non richiede file di configurazione nei progetti.

## Contesto del repository

- **Prodotto**: plugin di workflow per Claude CLI e OpenCode CLI. Funziona su repository diversi senza configurazione manuale.
- **Stack**: Markdown per skill, regole e template. Node.js senza dipendenze per i test. PowerShell per il rilascio.
- **Struttura**: `core/` contiene il comportamento, `adapters/` i plugin generati, `bin/` l'installer npx, `scripts/` sincronizzazione e rilascio, `tests/` le verifiche.
- **Verifica**: `npm test`.
- **Da evitare**: file di configurazione obbligatori per progetto, regole duplicate fuori da `core/`, segreti e credenziali nel repository.

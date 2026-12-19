# AGENTS.md — Regole di lavoro

Regole vincolanti per ogni agente AI che lavora sul repository `team-workflow`.

La fonte unica del comportamento globale è [`core/rules/GUIDELINES.md`](core/rules/GUIDELINES.md), insieme alle skill in `core/skills/` e alla [`convenzione commit`](core/rules/commit-convention.md). Il plugin è globale: non richiede file di configurazione nei progetti.

## Contesto di questo repository

- **Prodotto**: plugin e workflow aziendale riutilizzabile per Claude CLI e OpenCode CLI, utilizzabile su progetti diversi senza configurazione manuale.
- **Stack**: Markdown per skill, regole e template; Node.js senza dipendenze per i test; PowerShell per lo script di rilascio.
- **Struttura**: `core/` è la fonte unica del comportamento; `tests/` verifica il nucleo; `docs/` contiene piano, copertura e rilascio; gli adattatori CLI saranno aggiunti negli step successivi.
- **Verifica**: `node --test tests/core.test.mjs`.
- **Cosa NON fare**: non reintrodurre file di configurazione obbligatori per progetto; non duplicare regole fuori da `core/`; non inserire segreti o credenziali.

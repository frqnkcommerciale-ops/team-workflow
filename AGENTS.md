# AGENTS.md — Regole di lavoro

Regole vincolanti per ogni agente AI che lavora sul repository `team-workflow`.

La fonte unica delle regole è [`core/rules/AGENTS.md`](core/rules/AGENTS.md): leggila e applicala a ogni attività, insieme a [`core/rules/CONTRIBUTING.md`](core/rules/CONTRIBUTING.md) e [`core/rules/commit-convention.md`](core/rules/commit-convention.md).

## Contesto di questo repository

- **Prodotto**: plugin e workflow aziendale riutilizzabile per Claude CLI e OpenCode CLI.
- **Stack**: Markdown per skill, regole e template; Node.js senza dipendenze per i test; PowerShell per lo script di rilascio.
- **Struttura**: `core/` è la fonte unica del comportamento; `tests/` verifica il nucleo; `docs/` contiene piano, copertura, rilascio e convenzione commit; gli adattatori CLI saranno aggiunti negli step successivi.
- **Verifica**: `node --test tests/core.test.mjs`.
- **Cosa NON fare**: non modificare solo un adattatore se la regola vive nel core; non duplicare regole fuori da `core/`; non inserire segreti o credenziali.

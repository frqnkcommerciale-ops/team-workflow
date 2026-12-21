# Adattatori CLI

Gli adattatori portano il nucleo `core/` dentro Claude CLI e OpenCode CLI. Skill, comandi, agenti, regole e il modulo `lib/team-workflow.mjs` in queste cartelle vengono generati da `scripts/sincronizza-adattatori.mjs`. Non modificarli a mano; il codice specifico di plugin e hook resta scritto a mano nell'adattatore.

## Installazione consigliata

```sh
npx team-workflow install
```

Se preferisci evitare il registro npm, usa `npx github:frqnkcommerciale-ops/team-workflow install`.

Opzioni: `--target opencode|claude`, `--opencode-dir <cartella>`, `--claude-source <owner/repo>`.

Per aggiornare all'ultima versione pubblicata su npm: `npx team-workflow update`.

## Claude CLI

Per configurare il marketplace a mano:

```powershell
claude plugin marketplace add frqnkcommerciale-ops/team-workflow
claude plugin install team-workflow@team-workflow
```

Oppure dall'ultima versione locale del repository:

```powershell
.\scripts\installa-claude.ps1
```

Il plugin fornisce:

- hook `SessionStart` che parte disattivato.
- `/team-workflow:team-toggle` per attivare o disattivare la sessione.
- hook `UserPromptExpansion` e `UserPromptSubmit` per iniettare `GUIDELINES.md` e `commit-convention.md` solo a sessione attiva.
- hook `PreToolUse` che blocca commit non conformi, segreti in stage, branch principale e push diretti su `main`/`master` a sessione attiva.
- skill `team-workflow` e `team-debug`.
- comandi `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-check`, `/team-workflow:team-pr`, `/team-workflow:team-toggle`.
- agenti `team-workflow:team-reviewer` e `team-workflow:team-verifier`.

## OpenCode CLI

Installazione manuale equivalente:

```powershell
.\scripts\installa-opencode.ps1
```

Lo script copia il plugin OpenCode in `~/.config/opencode/plugins/team-workflow`, visibile in `/plugins` e in `opencode plugin list`. Copia anche skill, comandi e agenti in `~/.config/opencode`. Il plugin parte disattivato in ogni sessione e registra il comando nativo `/team-toggle`, che aggiunge o rimuove linee guida e convenzione commit dalla sessione corrente. A sessione attiva un hook blocca i comandi shell `git commit` e `git push` non conformi.

Comandi disponibili: `/team-toggle`, `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-check`, `/team-pr`.

Per verificare l'installazione: `npx team-workflow doctor`.

## Sviluppo

Ogni modifica a `core/` va seguita da rigenerazione e verifica:

```powershell
npm run sync
npm test
npm run sync -- --check
```

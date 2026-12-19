# Adattatori CLI

Gli adattatori traducono il nucleo `core/` nei formati di Claude CLI e OpenCode CLI. Skill, comandi, agenti e regole degli adattatori sono generati da `scripts/sincronizza-adattatori.mjs`: non modificarli a mano.

## Installazione consigliata

```powershell
npx team-workflow install
```

In alternativa, senza registro npm: `npx github:frqnkcommerciale-ops/team-workflow install`.

Opzioni: `--target opencode|claude`, `--opencode-dir <cartella>`, `--claude-source <owner/repo>`.

## Claude CLI

Installazione manuale equivalente:

```powershell
claude plugin marketplace add frqnkcommerciale-ops/team-workflow
claude plugin install team-workflow@team-workflow
```

Oppure dall'ultima versione locale del repository:

```powershell
.\scripts\installa-claude.ps1
```

Il plugin fornisce:
- Hook `SessionStart` che parte disattivato, `/team-workflow:team-toggle` per attivare o disattivare la sessione, hook `UserPromptExpansion` e `UserPromptSubmit` per iniettare `GUIDELINES.md` e `commit-convention.md` solo a sessione attiva;
- skill `team-workflow` e `team-debug`;
- comandi `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-pr`, `/team-workflow:team-toggle`;
- agenti `team-workflow:team-reviewer` e `team-workflow:team-verifier`.

## OpenCode CLI

Installazione manuale equivalente:

```powershell
.\scripts\installa-opencode.ps1
```

Lo script copia il plugin OpenCode in `~/.config/opencode/plugins/team-workflow` (visibile in `/plugins` e `opencode plugin list`), le skill, i comandi e gli agenti in `~/.config/opencode`. Il plugin parte disattivato in ogni sessione e registra il comando nativo `/team-toggle` che aggiunge o rimuove linee guida e convenzione commit dalla sessione corrente.

Comandi disponibili: `/team-toggle`, `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.

## Sviluppo

Dopo ogni modifica a `core/`:

```powershell
node scripts/sincronizza-adattatori.mjs
node scripts/sincronizza-adattatori.mjs --check
```

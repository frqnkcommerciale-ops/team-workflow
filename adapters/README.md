# Adattatori CLI

Gli adattatori traducono il nucleo `core/` nei formati di Claude CLI e OpenCode CLI. Skill, comandi, agenti e regole degli adattatori sono generati da `scripts/sincronizza-adattatori.mjs`: non modificarli a mano.

## Claude CLI

Installazione globale utente:

```powershell
claude plugin install team-workflow --marketplace frqnkcommerciale-ops/team-workflow
```

Oppure dall'ultima versione locale del repository:

```powershell
.\scripts\installa-claude.ps1
```

Il plugin fornisce:
- hook `SessionStart` che inietta `GUIDELINES.md` e `commit-convention.md` in ogni sessione;
- skill `team-workflow` e `team-debug`;
- comandi `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-pr`;
- agenti `team-workflow:team-reviewer` e `team-workflow:team-verifier`.

## OpenCode CLI

Installazione globale:

```powershell
.\scripts\installa-opencode.ps1
```

Lo script copia skill, comandi e agenti in `~/.config/opencode` e inserisce o aggiorna un blocco delimitato in `~/.config/opencode/AGENTS.md` con linee guida e convenzione commit. Il resto del file non viene toccato.

Comandi disponibili: `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.

## Sviluppo

Dopo ogni modifica a `core/`:

```powershell
node scripts/sincronizza-adattatori.mjs
node scripts/sincronizza-adattatori.mjs --check
```

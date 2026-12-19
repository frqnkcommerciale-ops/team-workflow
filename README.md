# Team Workflow

Plugin globale di workflow aziendale per **Claude CLI** e **OpenCode CLI**. Si installa una volta per macchina e vale per ogni progetto: nessun file da copiare, nessuna configurazione da compilare, nessun `AGENTS.md` obbligatorio.

Fornisce all'agente:
- linee guida globali sempre attive: rilevamento automatico del progetto, prodotto, pianificazione, implementazione, debug, verifica, revisione, commit e PR;
- regole vincolanti su commenti e commit in italiano, sicurezza, backup dati e controllo costi;
- skill `team-workflow` e `team-debug`;
- comandi rapidi `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`;
- agenti di revisione `team-reviewer` e verifica `team-verifier`.

Allo sviluppatore fornisce un workflow ripetibile: apri un progetto qualsiasi, chiedi un'attività, approvi piano e verifica, fai merge.

## Installazione

### Claude CLI

Dentro Claude Code:

```text
/plugin install team-workflow --marketplace frqnkcommerciale-ops/team-workflow
```

Oppure dal repository locale:

```powershell
.\scripts\installa-claude.ps1
```

Il plugin inietta le linee guida globali a ogni avvio sessione tramite hook `SessionStart` e carica skill, comandi e agenti senza file di progetto. I comandi sono namespaciati: `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-pr`.

### OpenCode CLI

```powershell
.\scripts\installa-opencode.ps1
```

Lo script installa:
- il plugin OpenCode in `~/.config/opencode/plugins/team-workflow`, visibile in `/plugins` e in `opencode plugin list`, che inietta le linee guida globali nel contesto di ogni sessione;
- skill, comandi e agenti in `~/.config/opencode`;
- rimuove l'eventuale vecchio blocco `team-workflow` da `AGENTS.md`, ora non più necessario.

Comandi disponibili: `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.

## Struttura del repository

| Percorso | Scopo |
| --- | --- |
| `core/` | Fonte unica del comportamento: skill, comandi, agenti, linee guida e template interni |
| `core/README.md` | Mappa del nucleo e uso globale sui progetti |
| `core/skills/team-workflow/SKILL.md` | Ciclo di lavoro completo con rilevamento automatico del progetto |
| `core/skills/team-debug/SKILL.md` | Procedura di debug sistematico |
| `core/commands/` | Comandi condivisi `/team-*` |
| `core/agents/` | Agenti condivisi revisore e verificatore |
| `core/rules/GUIDELINES.md` | Linee guida globali vincolanti per ogni progetto |
| `core/rules/commit-convention.md` | Convenzione commit del plugin |
| `core/templates/` | Template interni usati dal workflow, non configurazione progetto |
| `adapters/claude/` | Plugin Claude CLI: manifest, hook, skill, comandi, agenti generati |
| `adapters/opencode/` | Adattatore OpenCode CLI con plugin reale in `plugin/team-workflow` e file generati |
| `adapters/README.md` | Installazione e manutenzione degli adattatori |
| `.claude-plugin/marketplace.json` | Marketplace Claude CLI del repository |
| `scripts/sincronizza-adattatori.mjs` | Genera e verifica gli adattatori da `core/` |
| `scripts/installa-claude.ps1` | Installa il plugin in Claude CLI |
| `scripts/installa-opencode.ps1` | Installa il plugin in OpenCode CLI |
| `scripts/rilascia.ps1` | Crea tag e release GitHub |
| `tests/` | Test di nucleo e adattatori |
| `docs/piano-plugin.md` | Piano e roadmap del plugin |
| `docs/copertura-articolo.md` | Matrice di copertura dell'articolo di riferimento |
| `docs/release.md` | Procedura di rilascio |
| `AGENTS.md` | Regole per chi contribuisce a questo repository |

## Sviluppo e verifica

```powershell
node --test tests/*.test.mjs
node scripts/sincronizza-adattatori.mjs --check
```

Dopo ogni modifica a `core/` rigenera gli adattatori con `node scripts/sincronizza-adattatori.mjs`.

## Manutenzione

Il comportamento vive solo in `core/`. Per cambiare una regola si modifica il nucleo, si rigenerano gli adattatori e si aggiornano i test. Ogni modifica è una pull request con la checklist standard. Vedi [`docs/release.md`](docs/release.md) per i rilasci.

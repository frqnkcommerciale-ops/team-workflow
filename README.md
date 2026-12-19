# Team Workflow

[![npm version](https://img.shields.io/npm/v/team-workflow.svg)](https://www.npmjs.com/package/team-workflow)
[![npm downloads](https://img.shields.io/npm/dm/team-workflow.svg)](https://www.npmjs.com/package/team-workflow)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D22-3c873a.svg)](https://nodejs.org)
[![Verifica](https://github.com/frqnkcommerciale-ops/team-workflow/actions/workflows/verifica.yml/badge.svg)](https://github.com/frqnkcommerciale-ops/team-workflow/actions/workflows/verifica.yml)

Plugin globale di workflow aziendale per **Claude CLI** e **OpenCode CLI**. Installi una volta sola e lavori su qualsiasi progetto: nessun file di configurazione da copiare o compilare.

Trasforma l'agente AI in un membro del team: valida il problema, pianifica, implementa, verifica e prepara pull request pulite. Ogni sessione parte disattivata; `/team-toggle` attiva le linee guida solo quando servono.

## Perché Team Workflow

| Senza Team Workflow | Con Team Workflow |
| --- | --- |
| Regole sparse tra chat, README e memoria dell'agente | Linee guida globali applicate con continuità |
| Implementazioni che partono prima di capire il problema | Validazione, PRD breve e pianificazione a slice |
| Debug improvvisato e tentativi alla cieca | Debug sistematico con ipotesi, prove e test di regressione |
| Commit e PR incoerenti tra progetti | Commit Conventional in italiano e template PR completo |
| Configurazione da ricopiare in ogni repository | Zero configurazione nel progetto |

## Installazione

Requisiti: Node.js 22 o superiore; Claude CLI e/o OpenCode CLI.

```sh
npx team-workflow install
```

Il comando installa il plugin in OpenCode e in Claude CLI, rilevando i CLI presenti. Per scegliere un solo CLI:

```sh
npx team-workflow install --target opencode
npx team-workflow install --target claude
```

In alternativa, senza passare dal registro npm:

```powershell
npx github:frqnkcommerciale-ops/team-workflow install
```

Opzioni:

| Opzione | Valore predefinito | Descrizione |
| --- | --- | --- |
| `--target` | `all` | CLI da installare: `all`, `opencode` o `claude` |
| `--opencode-dir` | `~/.config/opencode` | Cartella di configurazione OpenCode |
| `--claude-source` | `frqnkcommerciale-ops/team-workflow` | Sorgente marketplace Claude |
| `-h`, `--help` | - | Mostra l'aiuto |

Pacchetto npm: [`team-workflow`](https://www.npmjs.com/package/team-workflow).

## Avvio rapido

1. Installa il plugin con `npx team-workflow install`.
2. Apri un progetto qualsiasi e avvia una sessione.
3. Attiva Team Workflow nella sessione con `/team-toggle`.
4. Usa un comando per iniziare.

```text
/team-toggle
/team-prd esportazione mensile delle fatture in PDF
/team-plan esportazione mensile delle fatture in PDF
/team-review
/team-pr
```

In Claude CLI anteponi `/team-workflow:` ai comandi, per esempio `/team-workflow:team-toggle` e `/team-workflow:team-prd`.

## Come funziona

- Ogni sessione parte con Team Workflow **disattivato**.
- `/team-toggle` attiva le linee guida nella sessione corrente; eseguilo di nuovo per disattivarle.
- Quando è attivo, l'agente riceve le linee guida globali e la convenzione commit.
- All'inizio di ogni attività l'agente rileva stack, comandi, struttura e convenzioni dal repository.
- Nessuna configurazione richiesta nel progetto; eventuali `README` o `AGENTS.md` esistenti sono letti come contesto.

```mermaid
flowchart LR
  A[Toggle ON] --> B[Rilevamento progetto]
  B --> C[Validazione e PRD]
  C --> D[Piano a slice]
  D --> E[Implementazione]
  E --> F[Verifica e review]
  F --> G[Commit e PR]
  G --> H[Merge e chiusura]
```

## Cosa installa

### Claude CLI

- Plugin `team-workflow` con hook `SessionStart`, `UserPromptExpansion` e `UserPromptSubmit`: ogni sessione parte disattivata, `/team-workflow:team-toggle` attiva o disattiva le linee guida globali nella sessione corrente.
- Skill `team-workflow` e `team-debug`.
- Comandi `/team-workflow:team-toggle`, `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-pr`.
- Agenti `team-workflow:team-reviewer` e `team-workflow:team-verifier`.

### OpenCode CLI

- Plugin `team-workflow` in `~/.config/opencode/plugins/team-workflow`, visibile in `/plugins` e in `opencode plugin list`.
- Skill `team-workflow` e `team-debug`.
- Comandi `/team-toggle`, `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.
- Agenti `team-reviewer` e `team-verifier`.

## Comandi

| Comando OpenCode | Comando Claude CLI | Uso |
| --- | --- | --- |
| `/team-toggle` | `/team-workflow:team-toggle` | Attiva o disattiva Team Workflow nella sessione corrente |
| `/team-plan` | `/team-workflow:team-plan` | Pianifica in slice piccoli senza modificare file |
| `/team-prd` | `/team-workflow:team-prd` | Crea PRD breve e flusso utente |
| `/team-debug` | `/team-workflow:team-debug` | Avvia il debug sistematico |
| `/team-review` | `/team-workflow:team-review` | Rivede il diff in sola lettura |
| `/team-pr` | `/team-workflow:team-pr` | Prepara verifica, commit e pull request |

## Architettura

```text
core/                  fonte unica del comportamento
adapters/claude/       plugin generato per Claude CLI
adapters/opencode/     plugin generato per OpenCode CLI
bin/team-workflow.mjs  installer globale via npx
scripts/               sincronizzazione adattatori e utility di rilascio
tests/                 test di nucleo, adattatori, CLI e rilascio
docs/                  procedura di rilascio e pubblicazione npm
```

`core/` è la fonte unica: skill, comandi, agenti, regole e template vivono qui. Dopo ogni modifica esegui `npm run sync` per rigenerare gli adattatori; non modificare i file generati a mano. Dettagli in [`adapters/README.md`](adapters/README.md) e [`core/README.md`](core/README.md).

## Sicurezza e privacy

- Dopo l'installazione, durante l'uso tutto funziona in locale: nessuna telemetria, nessun servizio esterno e nessun dato inviato fuori dalla macchina.
- Le linee guida vengono applicate solo alle sessioni in cui Team Workflow è attivo.
- Le regole richiedono revisione dedicata per autenticazione, permessi e migrazioni dei dati, backup prima di operazioni distruttive e nessun segreto nel repository.
- L'installer scrive solo nella configurazione globale del CLI selezionato e non modifica i progetti.

## Sviluppo

```sh
npm test
npm run sync
npm run sync -- --check
```

`npm test` verifica nucleo, adattatori, installer e configurazione di rilascio. La CI esegue gli stessi controlli su Node.js 22 e 24 a ogni push su `main` e a ogni pull request verso `main`. Rilascio, configurazione di `NPM_TOKEN` e deploy npm in [`docs/release.md`](docs/release.md).

## Licenza

Distribuito con licenza [MIT](LICENSE).

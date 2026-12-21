# Team Workflow

[![npm version](https://img.shields.io/npm/v/team-workflow.svg)](https://www.npmjs.com/package/team-workflow)
[![npm downloads](https://img.shields.io/npm/dm/team-workflow.svg)](https://www.npmjs.com/package/team-workflow)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node.js >= 22](https://img.shields.io/badge/Node.js-%3E%3D22-3c873a.svg)](https://nodejs.org)
[![Verifica](https://github.com/frqnkcommerciale-ops/team-workflow/actions/workflows/verifica.yml/badge.svg)](https://github.com/frqnkcommerciale-ops/team-workflow/actions/workflows/verifica.yml)

Plugin globale di workflow per **Claude CLI** e **OpenCode CLI**. Si installa una volta per macchina e lavora su qualsiasi repository, senza file di configurazione da copiare o compilare.

Quando Team Workflow è attivo, l'agente sceglie un profilo adatto al rischio (`micro`, `feature` o `release`), segue il ciclo di lavoro, verifica con prove concrete e prepara una pull request leggibile. Ogni sessione parte disattivata. `/team-toggle` carica le linee guida solo quando servono.

## Perché Team Workflow

Le regole aziendali finiscono spesso in chat, README e memoria dell'agente, quindi cambiano da progetto a progetto. Team Workflow le sposta in un plugin unico, installato sulla macchina.

| Cosa cambia | Risultato |
| --- | --- |
| Linee guida | Le stesse regole in ogni sessione attiva, indipendentemente dal repository |
| Profili | `micro`, `feature` e `release`: più rigore dove il rischio è maggiore |
| Pianificazione | Prima del codice servono validazione del problema, PRD breve e slice verticali |
| Debug | Ipotesi e prove sono tracciate, con test di regressione quando si corregge un bug |
| Controlli | Commit, branch, segreti e push su main vengono verificati dalla CLI e dagli hook |
| Commit e PR | Messaggi Conventional in italiano e template PR compilato |
| Configurazione | Zero file da creare nel progetto |
| Aggiornamento | Un comando npm allinea plugin, skill, comandi e agenti all'ultima versione |

## Installazione

Requisiti: Node.js 22 o superiore, Claude CLI e/o OpenCode CLI.

```sh
npx team-workflow install
```

Il comando rileva i CLI presenti e installa il plugin in OpenCode e Claude CLI. Per scegliere un solo CLI:

```sh
npx team-workflow install --target opencode
npx team-workflow install --target claude
```

Se preferisci evitare il registro npm:

```sh
npx github:frqnkcommerciale-ops/team-workflow install
```

Opzioni:

| Opzione | Valore predefinito | Descrizione |
| --- | --- | --- |
| `--target` | `all` | CLI da installare: `all`, `opencode` o `claude` |
| `--opencode-dir` | `~/.config/opencode` | Cartella di configurazione OpenCode |
| `--claude-source` | `frqnkcommerciale-ops/team-workflow` | Sorgente marketplace Claude |
| `-v`, `--version` | - | Mostra la versione di Team Workflow |
| `-h`, `--help` | - | Mostra l'aiuto |

Pacchetto npm: [`team-workflow`](https://www.npmjs.com/package/team-workflow).

## Aggiornamento

Per aggiornare Team Workflow all'ultima versione pubblicata su npm:

```sh
npx team-workflow update
```

Il comando richiama `npx team-workflow@latest install` e:

- scarica l'ultima versione pubblicata del pacchetto npm;
- aggiorna plugin, skill, comandi e agenti per Claude CLI e OpenCode CLI;
- lascia intatti gli altri file della configurazione;
- accetta le stesse opzioni dell'installazione, per esempio `npx team-workflow update --target opencode`.

Per controllare la versione in uso:

```sh
npx team-workflow --version
```

Se arrivi da una versione precedente alla `0.3.0`, esegui il primo aggiornamento con:

```sh
npx team-workflow@latest install
```

Dalla `0.3.0` in poi basta `npx team-workflow update`. In alternativa puoi sempre usare `npx team-workflow@latest install`.

## Avvio rapido

1. Installa il plugin con `npx team-workflow install`.
2. Apri un progetto e avvia una sessione.
3. Attiva il workflow con `/team-toggle`.
4. Parti da un comando.

```text
/team-toggle
/team-prd esportazione mensile delle fatture in PDF
/team-plan esportazione mensile delle fatture in PDF
/team-review
/team-check
/team-pr
```

In Claude CLI anteponi `/team-workflow:` ai comandi, per esempio `/team-workflow:team-toggle` e `/team-workflow:team-prd`.

## Come funziona

Ogni sessione parte con Team Workflow **disattivato**. `/team-toggle` aggiunge alla sessione corrente le linee guida globali e la convenzione commit. Eseguilo di nuovo per rimuoverle.

Con il workflow attivo, l'agente legge stack, comandi, struttura e convenzioni direttamente dal repository. Non crea file di configurazione. Eventuali `README` o `AGENTS.md` già presenti vengono trattati come contesto.

Il profilo si sceglie in base al rischio: `micro` per fix piccoli e documentazione, `feature` per funzionalità e modifiche significative, `release` per pubblicazioni, rollback e configurazioni critiche. Nel dubbio si usa il profilo più alto. Solo il profilo `feature` e `release` richiedono PRD, piano a slice e review completa.

Prima di commit e pull request la CLI verifica branch, segreti in stage e formato del commit; gli hook bloccano i comandi `git commit` e `git push` non conformi quando la sessione è attiva.

```mermaid
flowchart LR
  A[Toggle ON] --> B[Rilevamento progetto]
  B --> P{Profilo}
  P -->|micro| M[Obiettivo e verifica minima]
  P -->|feature| C[Validazione, PRD e piano a slice]
  P -->|release| R[Feature + backup e rollback]
  C --> D[Implementazione]
  M --> D
  R --> D
  D --> E[Verifica e review]
  E --> G[Commit e PR]
  G --> H[Merge e chiusura]
```

## Controlli da riga di comando

```sh
npx -y team-workflow check branch
npx -y team-workflow check secrets
npx -y team-workflow check commit "feat(area): descrizione in italiano"
npx -y team-workflow check all --message "feat(area): descrizione in italiano"
npx -y team-workflow context [--refresh]
npx -y team-workflow doctor
```

`check secrets` analizza i file in stage, rifiuta `.env` e cerca token, chiavi private e credenziali in chiaro. `context` rileva stack e comandi e salva la cache fuori dal repository. `doctor` confronta l'installazione OpenCode con il pacchetto e segnala file mancanti o diversi.

## Cosa installa

### Claude CLI

- Plugin `team-workflow` con gli hook `SessionStart`, `UserPromptExpansion`, `UserPromptSubmit` e `PreToolUse`. Ogni sessione parte disattivata e `/team-workflow:team-toggle` attiva o disattiva le linee guida globali nella sessione corrente. A sessione attiva `PreToolUse` blocca commit non conformi, segreti in stage, branch principale e push diretti su `main`/`master`.
- Skill `team-workflow` e `team-debug`.
- Comandi `/team-workflow:team-toggle`, `/team-workflow:team-plan`, `/team-workflow:team-prd`, `/team-workflow:team-debug`, `/team-workflow:team-review`, `/team-workflow:team-check`, `/team-workflow:team-pr`.
- Agenti `team-workflow:team-reviewer` e `team-workflow:team-verifier`.

### OpenCode CLI

- Plugin `team-workflow` in `~/.config/opencode/plugins/team-workflow`, visibile in `/plugins` e in `opencode plugin list`. A sessione attiva protegge i comandi shell `git commit` e `git push` con gli stessi controlli.
- Skill `team-workflow` e `team-debug`.
- Comandi `/team-toggle`, `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-check`, `/team-pr`.
- Agenti `team-reviewer` e `team-verifier`.

## Comandi

| Comando OpenCode | Comando Claude CLI | Uso |
| --- | --- | --- |
| `/team-toggle` | `/team-workflow:team-toggle` | Attiva o disattiva Team Workflow nella sessione corrente |
| `/team-plan` | `/team-workflow:team-plan` | Pianifica in slice piccoli senza modificare file |
| `/team-prd` | `/team-workflow:team-prd` | Crea PRD breve e flusso utente |
| `/team-debug` | `/team-workflow:team-debug` | Avvia il debug sistematico |
| `/team-review` | `/team-workflow:team-review` | Rivede il diff in sola lettura |
| `/team-check` | `/team-workflow:team-check` | Esegue i controlli deterministici e riporta l'esito |
| `/team-pr` | `/team-workflow:team-pr` | Prepara verifica, commit e pull request |

## Architettura

```text
core/                  fonte unica del comportamento, profili e modulo controlli
adapters/claude/       plugin generato per Claude CLI, hook e modulo controlli copiato
adapters/opencode/     plugin generato per OpenCode CLI, hook e modulo controlli copiato
bin/team-workflow.mjs  installer globale e comandi check/context/doctor via npx
scripts/               sincronizzazione adattatori e utility di rilascio
tests/                 test di nucleo, adattatori, controlli, protezione, CLI e rilascio
```

`core/` contiene la fonte unica: skill, comandi, agenti, regole e template. Dopo una modifica lancia `npm run sync` per rigenerare gli adattatori. I file sotto `adapters/` non vanno modificati a mano. Dettagli in [`adapters/README.md`](adapters/README.md) e [`core/README.md`](core/README.md).

## Sicurezza e privacy

- Dopo l'installazione l'uso resta in locale. Il plugin non invia telemetria, non chiama servizi esterni e non manda dati fuori dalla macchina.
- Team Workflow applica le linee guida solo nelle sessioni attive.
- Le regole impongono revisione dedicata per autenticazione, permessi e migrazioni dati. Richiedono backup prima di operazioni distruttive e vietano segreti nel repository. Gli hook e i controlli CLI applicano questi divieti in locale.
- L'installer scrive solo nella configurazione globale del CLI selezionato. Non tocca i progetti.

## Sviluppo

```sh
npm test
npm run sync
npm run sync -- --check
```

`npm test` copre nucleo, adattatori, installer e configurazione di rilascio. La CI esegue gli stessi controlli su Node.js 22 e 24 per ogni push su `main` e per ogni pull request verso `main`. Il rilascio è automatizzato dai workflow GitHub Actions e dagli script in `scripts/`.

## Licenza

Distribuito con licenza [MIT](LICENSE).

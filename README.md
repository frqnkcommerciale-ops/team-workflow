# Team Workflow

Plugin globale di workflow per **Claude CLI** e **OpenCode CLI**. Installi una volta sola e lavori su qualsiasi progetto: nessun file di configurazione da copiare o compilare.

## Installazione

Requisiti: Node.js 18 o superiore; Claude CLI e/o OpenCode CLI.

```powershell
npx team-workflow install
```

Il comando installa il plugin in OpenCode e in Claude CLI, rilevando i CLI presenti. Per scegliere un solo CLI:

```powershell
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

Pacchetto npm: [`team-workflow`](https://www.npmjs.com/package/team-workflow).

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

### Pulizia automatica
- Rimuove il vecchio blocco `team-workflow` da `AGENTS.md` di OpenCode, se presente.
- Rimuove la vecchia skill OpenCode `company-workflow`, se presente.

## Comandi

| Comando OpenCode | Comando Claude CLI | Uso |
| --- | --- | --- |
| `/team-toggle` | `/team-workflow:team-toggle` | Attiva o disattiva Team Workflow nella sessione corrente |
| `/team-plan` | `/team-workflow:team-plan` | Pianifica in slice piccoli senza modificare file |
| `/team-prd` | `/team-workflow:team-prd` | Crea PRD breve e flusso utente |
| `/team-debug` | `/team-workflow:team-debug` | Avvia il debug sistematico |
| `/team-review` | `/team-workflow:team-review` | Rivede il diff in sola lettura |
| `/team-pr` | `/team-workflow:team-pr` | Prepara verifica, commit e pull request |

## Come funziona

- Ogni sessione parte con Team Workflow **disattivato**.
- Esegui `/team-toggle` per attivare le linee guida nella sessione corrente; eseguilo di nuovo per disattivarle.
- All'inizio di ogni attività attiva, l'agente rileva stack, comandi, struttura e convenzioni dal repository.
- Guideline globali: validazione, PRD, flusso utente, pianificazione, implementazione, debug, verifica, revisione, commit e PR.
- Regole fisse: commenti e commit in italiano, sicurezza dei dati, backup prima di operazioni distruttive, controllo costi.
- Nessuna configurazione richiesta nel progetto; eventuali `README` o `AGENTS.md` esistenti sono letti come contesto.

## Sviluppo

```powershell
npm test
npm run sync -- --check
```

`core/` è la fonte unica; dopo ogni modifica esegui `npm run sync` per rigenerare gli adattatori. Dettagli in [`adapters/README.md`](adapters/README.md). Rilascio, configurazione di `NPM_TOKEN` e deploy npm in [`docs/release.md`](docs/release.md).

## Licenza

Distribuito con licenza [MIT](LICENSE).

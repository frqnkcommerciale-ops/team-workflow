# Changelog

Le novità utili per chi usa Team Workflow. Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e le versioni seguono [Semantic Versioning](https://semver.org/lang/it/).

## [0.3.0] - 2026-12-20

### Aggiunto
- Comando `npx team-workflow update` per aggiornare plugin, skill, comandi e agenti all'ultima versione pubblicata su npm, inoltrando le opzioni di installazione.
- Opzione `--version` per mostrare la versione di Team Workflow in uso.

## [0.2.1] - 2026-12-20

### Corretto
- `/team-toggle` in OpenCode mostra la conferma anche in una sessione nuova e vuota e gestisce invii concorrenti senza attivare il workflow due volte.

### Modificato
- Installazione OpenCode ripulita dalla migrazione legacy: aggiorna plugin, skill, comandi e agenti senza modificare il resto della configurazione.
- Rimossa documentazione superflua e rifinita quella esistente.

## [0.1.0] - 2026-12-19

### Aggiunto
- Comando `/team-toggle` per attivare o disattivare Team Workflow nella sessione corrente. All'avvio ogni sessione è disattivata.
- Installazione globale da npm con `npx team-workflow install`. Resta disponibile anche `npx github:frqnkcommerciale-ops/team-workflow install`.
- Supporto per Claude CLI con plugin, linee guida automatiche, skill, sei comandi e due agenti.
- Supporto per OpenCode CLI con plugin visibile in `/plugins`, linee guida automatiche, skill, sei comandi e due agenti.
- Comandi `/team-plan`, `/team-prd`, `/team-debug`, `/team-review` e `/team-pr`.
- Agenti `team-reviewer` e `team-verifier`.
- Rilevamento automatico di stack, comandi e convenzioni del progetto. Non serve configurazione nel repository.
- Licenza MIT.

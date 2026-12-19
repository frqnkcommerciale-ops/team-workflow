# Changelog

Tutte le novità utili per chi usa Team Workflow.
Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il versionamento segue [Semantic Versioning](https://semver.org/lang/it/).

## [Non rilasciato]

### Aggiunto
- Comando `/team-toggle` per attivare o disattivare Team Workflow nella sessione corrente. Ogni sessione parte disattivata.
- Installazione globale con un comando npx: `npx github:frqnkcommerciale-ops/team-workflow install`.
- Supporto completo per Claude CLI: plugin, linee guida automatiche, skill, sei comandi e due agenti.
- Supporto completo per OpenCode CLI: plugin visibile in `/plugins`, linee guida automatiche, skill, sei comandi e due agenti.
- Comandi `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.
- Agenti `team-reviewer` e `team-verifier`.
- Rilevamento automatico di stack, comandi e convenzioni del progetto: nessuna configurazione per progetto.

### Modificato
- Le vecchie configurazioni OpenCode `company-workflow` e blocco in `AGENTS.md` vengono rimosse in automatico durante l'installazione.

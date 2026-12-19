# Changelog

Le novità utili per chi usa Team Workflow. Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e le versioni seguono [Semantic Versioning](https://semver.org/lang/it/).

## [Non rilasciato]

### Modificato
- Il plugin richiede Node.js 22 o superiore.

### Rimosso
- L'installer non esegue più la pulizia automatica delle configurazioni legacy di OpenCode. Ora gestisce solo i file del plugin.
- Il vecchio nome del progetto non compare più nella documentazione pubblica.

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

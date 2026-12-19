# Changelog

Tutte le modifiche rilevanti del progetto sono documentate in questo file.
Il formato segue [Keep a Changelog](https://keepachangelog.com/it/1.1.0/) e il versionamento segue [Semantic Versioning](https://semver.org/lang/it/).

## [Non rilasciato]

### Aggiunto
- Rinomina del repository da `company-playbook` a `team-workflow`.
- Documento di piano del plugin multipiattaforma.
- Matrice di copertura rispetto all'articolo di riferimento.
- Workflow locale di rilascio con tag e creazione release GitHub.
- Nucleo condiviso `core/`: skill `team-workflow`, skill `team-debug`, linee guida globali, convenzione commit e template interni del workflow.
- Comandi condivisi `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.
- Agenti condivisi `team-reviewer` e `team-verifier`.
- Adattatore Claude CLI con manifest plugin, marketplace, hook `SessionStart` che inietta le linee guida, skill, comandi e agenti.
- Adattatore OpenCode CLI con plugin reale `team-workflow` in `plugins/team-workflow`, installer globale, skill, comandi e agenti.
- Script `sincronizza-adattatori.mjs` per generare e verificare gli adattatori dal nucleo.
- Test automatici del nucleo e degli adattatori con Node.js.

### Cambiato
- Modello globale: il plugin vale per ogni progetto senza copiare o compilare file di configurazione.
- Rilevamento automatico del progetto in `team-workflow` e nelle linee guida globali.
- Rimossi template `AGENTS.md` e `CONTRIBUTING.md` per progetto.
- Template pull request esteso con verifica, sicurezza, migrazioni e documentazione.

### Corretto
- Plugin OpenCode installato come pacchetto reale in `plugins/team-workflow`, visibile in `/plugins` e `opencode plugin list`; linee guida iniettate nel contesto sessione invece che in `AGENTS.md`.

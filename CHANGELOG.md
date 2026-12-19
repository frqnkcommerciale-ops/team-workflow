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
- Test automatici del nucleo con Node.js.

### Cambiato
- Modello globale: il plugin vale per ogni progetto senza copiare o compilare file di configurazione.
- Rilevamento automatico del progetto in `team-workflow` e nelle linee guida globali.
- Rimossi template `AGENTS.md` e `CONTRIBUTING.md` per progetto.
- Template pull request esteso con verifica, sicurezza, migrazioni e documentazione.

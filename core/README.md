# Nucleo condiviso Team Workflow

Questa cartella contiene l'unica fonte di verità del comportamento del plugin, indipendente da Claude CLI e OpenCode CLI. Gli adattatori in fase di sviluppo tradurranno questi contenuti nei formati supportati dai singoli CLI senza duplicare regole.

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `skills/team-workflow/SKILL.md` | Ciclo di lavoro completo: prodotto, pianificazione, implementazione, debug, verifica, review, commit e PR |
| `skills/team-debug/SKILL.md` | Procedura di debug sistematico |
| `rules/AGENTS.md` | Template delle regole AI da adattare a ogni progetto |
| `rules/CONTRIBUTING.md` | Template delle linee guida per sviluppatori |
| `rules/commit-convention.md` | Convenzione commit da copiare in `docs/commit-convention.md` |
| `templates/PRD.md` | PRD breve per funzionalità nuove |
| `templates/flusso-utente.md` | Flusso utente con stati, errori e passi successivi |
| `templates/verifica.md` | Checklist di verifica con evidenza |
| `templates/decision-log.md` | Registro decisioni |
| `templates/learning-log.md` | Registro lezioni |
| `templates/PULL_REQUEST_TEMPLATE.md` | Template pull request da copiare in `.github/PULL_REQUEST_TEMPLATE.md` |

## Applicazione a un progetto nuovo

1. Copia `rules/AGENTS.md` e `rules/CONTRIBUTING.md` nella radice del progetto.
2. Copia `rules/commit-convention.md` in `docs/commit-convention.md`.
3. Copia `templates/PULL_REQUEST_TEMPLATE.md` in `.github/PULL_REQUEST_TEMPLATE.md`.
4. Copia i template `PRD.md`, `flusso-utente.md`, `verifica.md`, `decision-log.md` e `learning-log.md` in `docs/`.
5. Compila in `AGENTS.md` la sezione "Contesto del progetto" prima di scrivere codice.

I percorsi di installazione automatici per Claude CLI e OpenCode CLI saranno aggiunti negli adattatori.

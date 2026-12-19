# Team Workflow

Standard di lavoro aziendale per tutti i progetti presenti e futuri. Definisce **un workflow fisso** che parte dalla validazione del problema e arriva alla chiusura del progetto, con regole comuni su:

- validazione, PRD, flussi utente e scelta dello stack;
- pianificazione a slice piccoli, implementazione, debug sistematico, verifica e revisione;
- **commenti e commit in italiano**, pull request sempre pronte per merge;
- **sicurezza dei dati**, migrazioni e controllo costi.

L'obiettivo finale è un plugin unico per **Claude CLI** e **OpenCode CLI**. Il nucleo condiviso è in `core/`; gli adattatori per i due CLI saranno aggiunti negli step successivi.

## Struttura del repository

| Percorso | Scopo |
| --- | --- |
| `core/README.md` | Mappa del nucleo condiviso e istruzioni di applicazione a un progetto |
| `core/skills/team-workflow/SKILL.md` | Ciclo di lavoro completo |
| `core/skills/team-debug/SKILL.md` | Procedura di debug sistematico |
| `core/rules/AGENTS.md` | Template regole AI per progetto |
| `core/rules/CONTRIBUTING.md` | Template linee guida per sviluppatori |
| `core/rules/commit-convention.md` | Convenzione commit |
| `core/templates/` | PRD, flusso utente, verifica, decision log, learning log, PR template |
| `tests/core.test.mjs` | Test del nucleo e della coerenza dei file |
| `docs/piano-plugin.md` | Piano e roadmap del plugin |
| `docs/copertura-articolo.md` | Matrice di copertura dell'articolo di riferimento |
| `docs/release.md` | Procedura di rilascio |
| `scripts/rilascia.ps1` | Script di tag e release GitHub |
| `AGENTS.md`, `CONTRIBUTING.md` | Puntatori alle regole canoniche per questo repository |

## Installazione skill in OpenCode (fase attuale)

Installa le skill dal nucleo (una volta per macchina):

```powershell
Copy-Item -Recurse -Force "D:\Dev\Progetti\team-workflow\core\skills\team-workflow" "$env:USERPROFILE\.config\opencode\skills\team-workflow"
Copy-Item -Recurse -Force "D:\Dev\Progetti\team-workflow\core\skills\team-debug" "$env:USERPROFILE\.config\opencode\skills\team-debug"
```

Se esiste una vecchia copia `company-workflow` nella cartella delle skill, rimuoverla per evitare doppioni.

## Applicazione a un progetto nuovo

Segui [`core/README.md`](core/README.md): copia regole e template nella radice del progetto, poi compila la sezione "Contesto del progetto" di `AGENTS.md`. L'installazione automatica per Claude CLI e OpenCode CLI arriverà con gli adattatori.

## Sviluppo e verifica

```powershell
node --test tests/core.test.mjs
```

## Manutenzione

Il comportamento vive solo in `core/`: per cambiare una regola si modifica il nucleo, poi si propagano i file nei progetti o negli adattatori. Ogni modifica è una pull request con la checklist standard. Vedi [`docs/release.md`](docs/release.md) per i rilasci.

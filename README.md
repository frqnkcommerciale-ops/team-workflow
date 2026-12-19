# Team Workflow

Standard di lavoro aziendale per tutti i progetti presenti e futuri. Definisce **un workflow fisso** che parte dalla pianificazione (plan mode) e arriva alla chiusura del progetto, con regole comuni su:

- ciclo di lavoro: **pianificazione → implementazione → revisione → pull request → merge → chiusura**;
- **commenti al codice in italiano**, chiari e pensati per un team di sviluppo;
- **pull request sempre pronte per merge** (diff pulito, checklist compilata);
- **commit business-friendly in italiano** (Conventional Commits).

L'obiettivo finale è un plugin unico per **Claude CLI** e **OpenCode CLI**. Lo stato del progetto e il piano di evoluzione sono in [`docs/piano-plugin.md`](docs/piano-plugin.md); la matrice di copertura rispetto all'articolo di riferimento è in [`docs/copertura-articolo.md`](docs/copertura-articolo.md).

## Contenuto del repository

| File | A chi serve | Scopo |
| --- | --- | --- |
| `AGENTS.md` | Agenti AI | Regole vincolanti di workflow, commenti e commit per il progetto |
| `CONTRIBUTING.md` | Sviluppatori | Le stesse regole spiegate per le persone, con esempi |
| `.github/PULL_REQUEST_TEMPLATE.md` | Sviluppatori e agenti | Checklist obbligatoria di ogni pull request |
| `skills/team-workflow/SKILL.md` | Agenti AI | Procedura operativa del ciclo di lavoro |
| `docs/commit-convention.md` | Tutti | Formato commit, tipi ammessi ed esempi |
| `docs/piano-plugin.md` | Team e agenti | Analisi, gap e roadmap verso il plugin multipiattaforma |
| `docs/copertura-articolo.md` | Team e agenti | Matrice tra i 16 consigli dell'articolo e lo stato attuale |
| `docs/release.md` | Team e agenti | Procedura di rilascio, tag e versionamento |
| `CHANGELOG.md` | Tutti | Storico delle modifiche per versione |

## Come si applica a un progetto nuovo

1. Crea il repository del progetto.
2. Copia nella radice del progetto: `AGENTS.md`, `CONTRIBUTING.md`, `docs/commit-convention.md` e `.github/PULL_REQUEST_TEMPLATE.md`.
3. Installa la skill (una volta per macchina):

   ```powershell
   Copy-Item -Recurse -Force "D:\Dev\Progetti\team-workflow\skills\team-workflow" "$env:USERPROFILE\.config\opencode\skills\team-workflow"
   ```

   Se esiste una vecchia copia `company-workflow` nella cartella delle skill, rimuoverla per evitare due versioni attive.

4. Apri il progetto in OpenCode: l'agente legge `AGENTS.md` e carica la skill `team-workflow` prima di iniziare.
5. Su GitHub/GitLab abilita la protezione del branch principale (review obbligatoria) quando disponibile.

## Come si applica a un progetto esistente

Copia gli stessi file nella radice. La skill è già attiva globalmente. Da quel momento ogni attività segue lo standard.

## Manutenzione

Il repository è la **unica fonte di verità**: per cambiare una regola si modifica qui, poi si propagano i file nei progetti interessati. Ogni modifica è essa stessa una pull request con la checklist standard.

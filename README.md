# Team Workflow

Plugin globale di workflow aziendale per **Claude CLI** e **OpenCode CLI**. Si installa una volta per macchina e vale per ogni progetto: nessun file da copiare, nessuna configurazione da compilare, nessun `AGENTS.md` obbligatorio.

Fornisce all'agente:
- un ciclo di lavoro chiaro: rilevamento progetto → prodotto → pianificazione → implementazione → debug → verifica → revisione → commit → PR → merge;
- regole vincolanti su commenti e commit in italiano, sicurezza, backup dati e controllo costi;
- procedure di debug sistematico e template interni per PRD, verifica e pull request.

Allo sviluppatore fornisce un workflow ripetibile: l'agente rileva automaticamente stack, comandi e convenzioni dal repository e chiede conferma prima di modificare codice.

## Stato del progetto

Il nucleo condiviso è pronto in `core/`. Gli adattatori per installare il plugin in Claude CLI e OpenCode CLI sono lo Step 3.

| Percorso | Scopo |
| --- | --- |
| `core/README.md` | Mappa del nucleo e uso globale sui progetti |
| `core/skills/team-workflow/SKILL.md` | Ciclo di lavoro completo con rilevamento automatico del progetto |
| `core/skills/team-debug/SKILL.md` | Procedura di debug sistematico |
| `core/rules/GUIDELINES.md` | Linee guida globali vincolanti per ogni progetto |
| `core/rules/commit-convention.md` | Convenzione commit del plugin |
| `core/templates/` | Template interni usati dal workflow, non configurazione progetto |
| `tests/core.test.mjs` | Test del nucleo e della coerenza dei file |
| `docs/piano-plugin.md` | Piano e roadmap del plugin |
| `docs/copertura-articolo.md` | Matrice di copertura dell'articolo di riferimento |
| `docs/release.md` | Procedura di rilascio |
| `scripts/rilascia.ps1` | Script di tag e release GitHub |
| `AGENTS.md` | Regole per chi contribuisce a questo repository |

## Installazione skill in OpenCode (fase attuale)

Installa le skill globali dal nucleo (una volta per macchina):

```powershell
Copy-Item -Recurse -Force "D:\Dev\Progetti\team-workflow\core\skills\team-workflow" "$env:USERPROFILE\.config\opencode\skills\team-workflow"
Copy-Item -Recurse -Force "D:\Dev\Progetti\team-workflow\core\skills\team-debug" "$env:USERPROFILE\.config\opencode\skills\team-debug"
```

Rimuovi la vecchia copia `company-workflow` se presente. Da questo momento le skill valgono per ogni progetto aperto in OpenCode, senza copiare file nel progetto.

Per Claude CLI l'installazione automatica arriverà con l'adattatore dello Step 3.

## Sviluppo e verifica

```powershell
node --test tests/core.test.mjs
```

## Manutenzione

Il comportamento vive solo in `core/`. Per cambiare una regola si modifica il nucleo, poi gli adattatori la distribuiscono. Ogni modifica è una pull request con la checklist standard. Vedi [`docs/release.md`](docs/release.md) per i rilasci.

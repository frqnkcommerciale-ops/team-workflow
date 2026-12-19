# Nucleo condiviso Team Workflow

Questa cartella contiene l'unica fonte di verità del plugin, indipendente da Claude CLI e OpenCode CLI. Il plugin è **globale**: si installa una volta per macchina e vale per ogni progetto. Non richiede copie, compilazioni o file di configurazione nei repository.

## Struttura

| Percorso | Contenuto |
| --- | --- |
| `skills/team-workflow/SKILL.md` | Ciclo di lavoro completo: rilevamento progetto, prodotto, pianificazione, implementazione, debug, verifica, review, commit e PR |
| `skills/team-debug/SKILL.md` | Procedura di debug sistematico |
| `commands/` | Comandi condivisi `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`, `/team-toggle` |
| `agents/` | Agenti condivisi `team-reviewer` e `team-verifier` |
| `rules/GUIDELINES.md` | Linee guida globali vincolanti per ogni progetto |
| `rules/commit-convention.md` | Convenzione commit del plugin |
| `templates/PRD.md` | Template interno per il PRD breve generato dall'agente |
| `templates/flusso-utente.md` | Template interno per il flusso utente |
| `templates/verifica.md` | Template interno per la verifica con evidenza |
| `templates/decision-log.md` | Template per registrare decisioni quando servono |
| `templates/learning-log.md` | Template per annotare lezioni riutilizzabili |
| `templates/PULL_REQUEST_TEMPLATE.md` | Template interno per la pull request |

## Uso su qualsiasi progetto

1. Installare il plugin una volta per macchina con `npx team-workflow install`.
2. Aprire un progetto qualsiasi senza copiare nulla.
3. Attivare Team Workflow nella sessione con `/team-toggle`.
4. All'inizio di ogni attività l'agente rileva automaticamente stack, comandi, struttura e convenzioni dal repository.
5. Nessuna sezione da compilare, nessun `AGENTS.md` obbligatorio, nessun file di configurazione del workflow.

I template in `templates/` sono strumenti interni del workflow: l'agente li usa per produrre PRD, verifica o PR nella conversazione, nella issue o nella pull request. Non sono configurazione da preparare prima.

## Sviluppo

Dopo ogni modifica al nucleo, rigenera gli adattatori con `npm run sync` e verifica tutto con `npm test` e `npm run sync -- --check`.

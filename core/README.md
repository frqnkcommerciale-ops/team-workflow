# Nucleo condiviso Team Workflow

Questa cartella contiene l'unica fonte del plugin. Skill, comandi, agenti, regole e template sono indipendenti dal CLI e vengono convertiti negli adattatori da `npm run sync`.

Il plugin è globale: si installa una volta per macchina, vale per ogni progetto e non richiede copie, compilazioni o file di configurazione nei repository.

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

1. Installa il plugin una volta per macchina con `npx team-workflow install`.
2. Apri un progetto senza copiare file.
3. Attiva il workflow nella sessione con `/team-toggle`.
4. All'inizio di ogni attività l'agente ricava dal repository stack, comandi, struttura e convenzioni.
5. Non devi compilare sezioni o preparare un `AGENTS.md`. Il workflow non usa file di configurazione nel progetto.

I template in `templates/` sono strumenti interni. L'agente li usa per produrre PRD, flussi utente, verifiche e pull request nella conversazione o nella issue. Non sono configurazione da preparare prima.

## Sviluppo

Quando modifichi `core/`, rigenera gli adattatori con `npm run sync`. Poi esegui `npm test` e `npm run sync -- --check`.

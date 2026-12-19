---
name: team-workflow
description: >
  Workflow aziendale fisso per ogni attività su un progetto: pianificazione,
  implementazione, revisione, pull request e merge. Regole vincolanti per
  commenti in italiano e commit business-friendly in italiano. Usare
  all'inizio di ogni attività su un repository dell'azienda e prima di aprire
  una pull request o un commit.
---

# Workflow aziendale

Questa skill definisce il ciclo di lavoro obbligatorio per tutti i progetti aziendali. Applica contemporaneamente le regole del progetto (`AGENTS.md`, `CONTRIBUTING.md`, `docs/commit-convention.md`) e quelle indicate qui.

## Fase 1 — Pianificazione (plan mode)

1. Leggi `AGENTS.md`, `CONTRIBUTING.md` e le convenzioni del repository.
2. Ispeziona il codice pertinente senza modificarlo.
3. Produci un piano scritto: obiettivo, approccio, file coinvolti, rischi, verifica prevista.
4. Chiedi conferma all'utente prima di modificare file, salvo che abbia chiesto di procedere direttamente.
5. Per attività grandi, suddividi il piano in task verificabili.

## Fase 2 — Implementazione

1. Crea o usa un branch dedicato (`feature/...`, `fix/...`, `docs/...`, `chore/...`).
2. Modifica solo ciò che serve al piano approvato.
3. Scrivi commenti **in italiano** chiari per un team: scopo di funzioni, classi e moduli pubblici; il perché di scelte non ovvie; `TODO(ticket): ...` per attività residue.
4. Mantieni i commenti esistenti sincronizzati con il codice.
5. Aggiungi o aggiorna test e verifica manuale quando serve.

## Fase 3 — Revisione

1. Esegui `git diff` e rileggi ogni modifica.
2. Controlla: correttezza, codice morto, commenti in italiano, commit conformi, diff circoscritto.
3. Se disponibile, delega il controllo a un subagent revisore con questi criteri.
4. Correggi quanto trovato prima di proseguire.

## Fase 4 — Commit e pull request

1. Scrivi commit in **Conventional Commits in italiano**, business-friendly:

   ```
   <tipo>(<ambito>): <descrizione in italiano, imperativo, minuscolo, senza punto>
   ```

   Tipi: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`.
   Un commit per cambiamento logico. Dettagli in `docs/commit-convention.md`.

2. Compila `.github/PULL_REQUEST_TEMPLATE.md` in tutte le sue voci, con obiettivo, modifiche e verifica.
3. Verifica build, test e lint disponibili prima di dichiarare la PR pronta.

## Fase 5 — Merge e chiusura

1. La PR è pronta per il merge solo con: test verdi, review approvata, checklist completa, nessun conflitto.
2. Dopo il merge, chiudi le attività residue e aggiorna la documentazione se necessario.

## Divieti

- Non saltare la pianificazione.
- Non scrivere commenti in inglese o in altre lingue.
- Non creare commit con messaggi in inglese o generici.
- Non fare push diretti sul branch principale.
- Non dichiarare conclusa un'attività senza verifica.

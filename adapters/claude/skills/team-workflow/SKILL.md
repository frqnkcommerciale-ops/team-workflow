---
name: team-workflow
description: >
  Workflow aziendale fisso per ogni attività su un progetto: validazione del
  problema, PRD, flussi utente, regole AI, pianificazione a slice piccole,
  implementazione, debug sistematico, verifica, revisione, commit e pull
  request. Regole vincolanti per commenti e commit in italiano. Usare
  all'inizio di ogni attività su un repository aziendale e prima di commit o
  pull request.
---

# Team Workflow

Questa skill è globale: si installa una volta con il plugin e vale per ogni progetto, senza file di configurazione o compilazione manuale. Il workflow vale per nuove funzionalità, correzioni, refactoring, documentazione, configurazione e rilasci.

In caso di conflitto, le istruzioni esplicite già presenti nel repository hanno priorità su questo documento, ma non è richiesto crearne.

## Principi

- L'agente è un copilota: vision, decisioni di prodotto e responsabilità restano del team.
- Prima di costruire, verifica che il problema esista e che l'utente sia chiaro.
- Lavora in slice piccoli, completi e verificabili.
- Nessuna affermazione di completamento senza evidenza: comandi, test o verifica manuale.
- Non nascondere errori con fallback silenziosi.
- I segreti non entrano mai nel codice, nei commit o nei diff.

## Fase 0 — Rilevamento automatico del progetto

1. Non chiedere all'utente di compilare file di regole o configurazioni del workflow.
2. Ricava dal repository: linguaggio, framework, dipendenze, comandi build/test/lint, struttura cartelle, test, migrazioni, naming, design e convenzioni esistenti.
3. Leggi le istruzioni già presenti nel repository (`README`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`): sono contesto utile, mai un prerequisito.
4. Se un dato non è deducibile, chiedilo durante la pianificazione del task.
5. Non creare file di configurazione del workflow nel progetto.
6. Ispeziona solo i file e i moduli coinvolti; non modificare nulla durante l'analisi.

## Fase 1 — Validazione e prodotto

Per una funzionalità nuova o una modifica significativa, prima del codice:

1. **Validazione**: scrivi il problema, chi lo vive, come lo risolve oggi e quale evidenza dimostra che vale la pena risolverlo.
2. **Ambito**: separa cosa entra ora da cosa può attendere.
3. **PRD breve**: usa il template interno `PRD.md` con obiettivo, utenti, requisiti, criteri di accettazione, rischi e stack scelto.
4. **Flusso utente**: usa il template interno `flusso-utente.md` per il percorso principale, inclusi successo, errori e passi successivi.
5. **Stack**: registra la scelta tecnica e il motivo; non introdurre librerie senza necessità.

Per correzioni piccole o manutenzione puoi saltare la parte prodotto, ma devi comunque dichiarare obiettivo, comportamento atteso e verifica.

## Fase 2 — Pianificazione e slice

1. Produci un piano scritto: obiettivo, approccio, file coinvolti, rischi, verifica prevista.
2. Suddividi in **slice verticali** piccoli: ogni slice produce un comportamento osservabile e ha criteri di accettazione.
3. Chiedi conferma prima di modificare file, salvo richiesta esplicita di procedere direttamente.
4. Evita piani giganti: se una slice supera poche ore di lavoro o tocca troppi moduli, spezzala.

Template slice:

```text
Slice: <nome>
Obiettivo: <risultato osservabile>
File previsti: <elenco>
Criteri di accettazione: <criteri verificabili>
Verifica: <comando, test o prova manuale>
Rischio: <basso/medio/alto e mitigazione>
```

## Fase 3 — Implementazione

1. Crea o usa un branch dedicato: `feature/...`, `fix/...`, `docs/...`, `chore/...`.
2. Modifica solo ciò che serve alla slice approvata. Niente refactoring speculativo.
3. Segui lo stile e le convenzioni del repository.
4. Scrivi commenti **in italiano**: scopo di funzioni, classi e moduli pubblici, perché di scelte non ovvie, `TODO(ticket): ...` per attività residue.
5. Mantieni i commenti esistenti aggiornati e rimuovi quelli obsoleti.
6. Aggiungi o aggiorna test quando cambia il comportamento.
7. Fai commit frequenti e piccoli, un commit per cambiamento logico.
8. Prima di una modifica distruttiva su dati: backup verificato e migrazione reversibile.

## Fase 4 — Debug sistematico

Quando incontri un bug, un test rosso o un comportamento inatteso, usa la skill `team-debug`:

1. Riproduci il problema e descrivilo con Given-When-Then.
2. Lavora su un bug alla volta.
3. Isola la causa con ipotesi ordinate e prove concrete.
4. Applica la correzione minima nel punto responsabile.
5. Aggiungi un test di regressione quando possibile.
6. Verifica la riproduzione originale e l'assenza di nuovi errori.

Non aggiungere fallback o failover che mascherano l'errore durante lo sviluppo.

## Fase 5 — Verifica

Prima di dire che il lavoro è concluso, compila il template `verifica.md`:

1. Esegui build, test e lint disponibili e riporta i comandi con l'esito.
2. Verifica i flussi core toccati dalla modifica.
3. Controlla regressioni, casi limite e gestione errori.
4. Verifica sicurezza: nessun segreto, nessuna credenziale, `.env` escluso da Git.
5. Se un controllo non è eseguibile, dillo chiaramente e motiva perché.

Nessuna affermazione di successo senza output o prova registrata.

## Fase 6 — Revisione

1. Esegui `git diff` e rileggi ogni modifica.
2. Controlla: correttezza, codice morto, commenti in italiano, diff circoscritto, test e documentazione aggiornati.
3. Verifica che non ci siano segreti, file temporanei o modifiche non pertinenti.
4. Se disponibile, delega la revisione a un subagente revisore con questi criteri.
5. Correggi quanto trovato prima di fare commit o aprire la pull request.

## Fase 7 — Commit e pull request

1. Scrivi commit in **Conventional Commits in italiano**, business-friendly:

   ```text
   <tipo>(<ambito>): <descrizione in italiano, imperativo, minuscolo, senza punto>
   ```

   Tipi: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`.
   Dettagli in `commit-convention.md` del plugin.

2. Compila il template della pull request in tutte le voci: obiettivo, modifiche, verifica, rischi o limiti.
3. Una PR per obiettivo, diff piccolo e leggibile.
4. Non fare push diretti sul branch principale.

## Fase 8 — Merge e chiusura

1. La PR è pronta per il merge solo con: test verdi, review approvata, checklist completa, nessun conflitto.
2. Dopo il merge aggiorna documentazione, changelog e registro decisioni se necessario.
3. Chiudi le attività residue o trasformale in TODO con riferimento al ticket.

## Sicurezza e dati

- Chiavi, password e token vanno in variabili d'ambiente o gestori di segreti, mai nel codice.
- Mantieni `.env` e i file di credenziali in `.gitignore`; versiona solo esempi senza valori reali.
- Non modificare autenticazione o schema dati senza comprensione completa, migrazione e revisione.
- Esegui un backup prima di operazioni distruttive su database o dati utente.

## Controllo costi

- Usa modelli più economici per correzioni piccole, stile e refactoring meccanico.
- Riserva i modelli più capaci ad architettura, debug difficile e decisioni di prodotto.
- Per ritocchi banali valuta la modifica manuale.
- Evita di ripetere enormi contesti nella stessa conversazione se non servono.

## Divieti

- Non saltare la pianificazione.
- Non scrivere commenti in inglese o in altre lingue.
- Non creare commit con messaggi in inglese o generici.
- Non fare push diretti sul branch principale.
- Non dichiarare conclusa un'attività senza verifica.
- Non inserire segreti o credenziali nel repository.

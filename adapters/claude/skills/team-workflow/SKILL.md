---
name: team-workflow
description: >
  Workflow operativo globale per ogni progetto: rilevamento automatico del
  repository, profili adattivi micro/feature/release, prodotto, pianificazione
  a slice, implementazione, debug, verifica con evidenza, revisione, commit e
  pull request. Usare quando si esegue il ciclo completo o una sua fase.
---

# Team Workflow

Questa skill è globale: si installa una volta con il plugin e vale per ogni progetto, senza file di configurazione o compilazione manuale. È il riferimento operativo del ciclo di lavoro; i principi vincolanti sono nelle linee guida globali (`GUIDELINES.md`), da non duplicare qui.

## Profili adattivi

Il profilo si dichiara all'inizio dell'attività e si registra nella verifica e nella pull request. Nel dubbio scegli il profilo più alto. Carica solo le sezioni del profilo scelto.

| Profilo | Quando | Sezioni da caricare |
| --- | --- | --- |
| `micro` | Fix piccolo, typo, docs, refactoring meccanico, modifica a basso rischio | Rilevamento, Profilo micro, Implementazione, Verifica minima, Commit e pull request |
| `feature` | Nuova funzionalità o modifica significativa | Ciclo completo: Rilevamento, Validazione e prodotto, Pianificazione, Implementazione, Verifica, Revisione, Commit e pull request, Merge e chiusura |
| `release` | Pubblicazione, rollback, migrazioni o configurazione critica | Tutte le sezioni del profilo feature più la checklist di release |

### Profilo micro

1. Dichiara obiettivo e comportamento atteso in poche righe.
2. Definisci la verifica minima (test mirato, lint o prova manuale).
3. Lavora su un branch dedicato (`fix/...`, `docs/...`, `chore/...`).
4. Non serve un PRD completo; salta Validazione e prodotto e Pianificazione articolata.
5. Applica la modifica minima, verifica e riporta evidenza.

### Profilo feature

Segui le fasi dalla Validazione e prodotto alla Merge e chiusura, con PRD breve, flusso utente, piano a slice, implementazione, verifica, revisione e pull request.

### Profilo release

Oltre al ciclo feature:

- verifica backup e rollback prima di ogni operazione distruttiva;
- aggiorna il changelog;
- esegui controllo segreti e build completa;
- esegui `npx -y team-workflow doctor` e riporta l'esito.

## Rilevamento automatico del progetto

1. Non chiedere all'utente di compilare file di regole o configurazioni del workflow.
2. Esegui `npx -y team-workflow context [--refresh]` per rilevare stack e comandi e riusare la cache locale fuori Git.
3. Ricava dal repository: linguaggio, framework, dipendenze, comandi build/test/lint, struttura cartelle, test, migrazioni, naming e convenzioni.
4. Leggi le istruzioni già presenti nel repository (`README`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`): sono contesto utile, mai un prerequisito.
5. Se un dato non è deducibile, chiedilo in pianificazione invece di inventare.
6. Non creare file di configurazione del workflow nel progetto.

## Fase 1 — Validazione e prodotto (feature, release)

1. Formula il problema, gli utenti e l'evidenza che il problema esiste.
2. Separa l'ambito incluso ora da quello escluso.
3. Prepara un **PRD** breve con il template interno `PRD.md`: obiettivo, utenti, requisiti, criteri di accettazione, rischi e stack scelto.
4. Descrivi il flusso utente con il template `flusso-utente.md`: percorso principale, successo, errori, stati vuoti e casi limite.
5. Se mancano informazioni essenziali, fai domande puntuali.

## Fase 2 — Pianificazione a slice

1. Analizza il repository senza modificarlo e produci un piano scritto: obiettivo, approccio, file coinvolti, rischi, verifica prevista.
2. Suddividi il piano in **slice** piccoli e verticali, ognuno con criteri di accettazione e verifica.
3. Indica le domande aperte o i dati mancanti.
4. Chiedi conferma prima di modificare file, salvo richiesta esplicita di procedere direttamente.

## Fase 3 — Implementazione

1. Crea o usa un branch dedicato: `feature/...`, `fix/...`, `docs/...`, `chore/...`.
2. Procedi uno slice alla volta, con diff circoscritto all'obiettivo.
3. Segui lo stile e le convenzioni del repository.
4. Aggiungi o aggiorna test e documentazione insieme al comportamento.
5. Mantieni i commenti in italiano, chiari e aggiornati.

## Debug sistematico

Usa la skill `team-debug` quando incontri un bug, un test rosso o una regressione: riproduzione Given-When-Then, isolamento della causa, un bug alla volta, correzione minima e test di regressione. Dopo 3 tentativi falliti sulla stessa ipotesi fermati e riporta cosa hai provato.

## Fase 4 — Verifica

1. Esegui build, test e lint disponibili e riporta comandi ed esiti concreti.
2. Esegui i controlli deterministici prima di commit o pull request e riportane l'esito:
   - `npx -y team-workflow check branch`
   - `npx -y team-workflow check secrets` (default: file in stage)
   - `npx -y team-workflow check commit "<messaggio>"`
   - `npx -y team-workflow check all --message "<messaggio>"` (`--message` opzionale se non c'è commit da validare)
   - `npx -y team-workflow doctor` (facoltativo in verifica, consigliato in release)
3. I fallimenti dei check vanno corretti, non ignorati.
4. Verifica i flussi core toccati, le regressioni e i casi limite.
5. Controlla che non siano stati introdotti segreti o credenziali.
6. Registra l'esito con il template `verifica.md`, inclusi profilo scelto e limiti residui.

## Fase 5 — Revisione

1. Esegui `git diff` e rileggi ogni modifica.
2. Controlla: correttezza, codice morto, commenti in italiano, diff circoscritto, test e documentazione aggiornati.
3. Verifica che non ci siano segreti, file temporanei o modifiche non pertinenti.
4. Se disponibile, delega la revisione all'agente `team-reviewer`.
5. Correggi quanto trovato prima di fare commit o aprire la pull request.

## Fase 6 — Commit e pull request

1. Scrivi commit in **Conventional Commits in italiano**, business-friendly:

   ```text
   <tipo>(<ambito>): <descrizione in italiano, imperativo, minuscolo, senza punto>
   ```

   Tipi: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`. Dettagli in `commit-convention.md` del plugin.

2. Prima del commit esegui `npx -y team-workflow check branch`, `npx -y team-workflow check secrets`, `npx -y team-workflow check commit "<messaggio>"`; per la verifica complessiva usa `npx -y team-workflow check all --message "<messaggio>"`.
3. Compila il template della pull request in tutte le voci: profilo, obiettivo, modifiche, verifica con esito dei check, rischi o limiti.
4. Una PR per obiettivo, diff piccolo e leggibile.
5. Non fare push diretti sul branch principale.

## Fase 7 — Merge e chiusura

1. La PR è pronta per il merge solo con: test verdi, review approvata, checklist completa, nessun conflitto.
2. Dopo il merge aggiorna documentazione, changelog e decision-log se necessario.
3. Chiudi le attività residue o trasformale in TODO con riferimento al ticket.

## Template di log

Sono opzionali e non vanno creati file nel repository senza richiesta.

- `decision-log.md`: registra decisioni architetturali o di prodotto non ovvie con una voce breve.
- `learning-log.md`: a fine feature o release annota lezioni riutilizzabili con una voce breve.

## Sicurezza e dati

- Chiavi, password e token vanno in variabili d'ambiente o gestori di segreti, mai nel codice.
- Mantieni `.env` e i file di credenziali in `.gitignore`; versiona solo esempi senza valori reali.
- Non modificare autenticazione o schema dati senza comprensione completa, migrazione e revisione.
- Esegui un backup prima di operazioni distruttive su database o dati utente e verifica il rollback.

## Controllo costi

- Usa modelli più economici per correzioni piccole, stile e refactoring meccanico.
- Riserva i modelli più capaci ad architettura, debug difficile e decisioni di prodotto.
- Per ritocchi banali valuta la modifica manuale.
- Evita di ripetere enormi contesti nella stessa conversazione se non servono.

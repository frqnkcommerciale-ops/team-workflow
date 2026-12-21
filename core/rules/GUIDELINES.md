# Team Workflow — Linee guida globali

Queste regole sono **vincolanti** per ogni agente AI che usa il plugin Team Workflow e valgono per ogni progetto, per ogni attività: funzionalità, correzioni, refactoring, documentazione, configurazione e rilasci.

Il plugin è globale: si installa una volta per macchina e non richiede file di configurazione, compilazione o copia nei repository. Il riferimento operativo è la skill `team-workflow`, caricata quando si esegue il ciclo completo.

## Rilevamento automatico del progetto

All'inizio di ogni attività ricava dal repository, senza chiedere compilazioni manuali:

- linguaggio, framework, dipendenze e gestore pacchetti;
- comandi di build, test, lint e avvio;
- struttura del codice, test, migrazioni e convenzioni esistenti;
- istruzioni già presenti (`README`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`), lette come contesto.

Se un dato non è deducibile, chiedilo durante la pianificazione. Non creare file di configurazione del workflow nel progetto.

## Scelta del profilo

Il profilo si dichiara all'inizio dell'attività e si registra nella verifica e nella pull request. Nel dubbio scegli il profilo più alto.

- **micro**: fix piccolo, typo, docs, refactoring meccanico, modifica a basso rischio. Obiettivo, comportamento atteso e verifica minima; branch dedicato; niente PRD completo.
- **feature**: nuova funzionalità o modifica significativa. Ciclo completo: PRD breve, flusso utente, piano a slice, implementazione, verifica, revisione, pull request.
- **release**: pubblicazione, rollback, migrazioni o configurazione critica. Tutto il profilo feature più backup e rollback verificati, changelog, controllo segreti e build completa.

## Regole comuni

- **Branch**: lavora sempre su un branch dedicato (`feature/...`, `fix/...`, `docs/...`, `chore/...`). Mai push diretti sul branch principale.
- **Commenti**: tutti i commenti nel codice, nei test, nelle configurazioni e nelle migrazioni sono in italiano corretto e aggiornati.
- **Verifica con evidenza**: nessuna attività è conclusa senza prova registrata. Esegui i controlli del progetto e riporta comandi ed esiti; i fallimenti si correggono, non si ignorano.
- **Commit e pull request**: commit in Conventional Commits in italiano, business-friendly; dettagli in `commit-convention.md`. Una PR per obiettivo, template compilato in tutte le voci.
- **Sicurezza e dati**: chiavi, password e token solo in variabili d'ambiente o gestori di segreti; `.env` escluso da Git. Cambi a dati, autenticazione o schema richiedono comprensione, migrazione, backup e rollback.
- **Controllo costi**: usa modelli più economici per correzioni piccole e refactoring meccanico; riserva i modelli più capaci ad architettura, debug difficile e decisioni di prodotto. Evita di ripetere contesti enormi senza necessità.
- **Controlli deterministici**: prima di commit o pull request esegui i check della CLI (`npx -y team-workflow check branch`, `check secrets`, `check commit "<messaggio>"`, `check all --message "<messaggio>"`) e riportane l'esito. Usa `npx -y team-workflow context [--refresh]` per rilevare stack e comandi.
- **Registri**: decision-log e learning-log restano opzionali e non vanno creati file nel repository senza richiesta.

## Criteri di chiusura

- Il diff è circoscritto all'obiettivo e riletto.
- Build, test, lint e check deterministici hanno esito riportato.
- I fallimenti sono corretti o dichiarati con motivazione.
- Il profilo scelto è registrato nella verifica e nella pull request.
- Nessun segreto, file temporaneo o modifica fuori scope nel diff.

## Divieti universali del progetto

- Non saltare la pianificazione quando il profilo la richiede.
- Non scrivere commenti in inglese o in altre lingue.
- Non creare commit con messaggi in inglese o generici.
- Non fare push diretti sul branch principale.
- Non dichiarare conclusa un'attività senza verifica.
- Non inserire segreti o credenziali nel repository.
- Non creare file di configurazione del workflow nel progetto.

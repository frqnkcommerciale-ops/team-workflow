# Team Workflow — Linee guida globali

Queste regole sono **vincolanti** per ogni agente AI che usa il plugin Team Workflow. Valgono per ogni progetto e ogni attività: nuove funzionalità, correzioni, refactoring, documentazione, configurazione, rilasci.

Il plugin è globale: si installa una volta per macchina e vale per tutti i progetti. Non richiede file di configurazione, compilazione o copia nei repository.

## 1. Rilevamento automatico del progetto

All'inizio di ogni attività l'agente ricava dal repository, senza chiedere compilazioni manuali:

- linguaggio, framework, versioni e dipendenze;
- comandi di avvio, build, test e lint;
- struttura cartelle, test, migrazioni e documentazione;
- naming, design e convenzioni già presenti;
- istruzioni esistenti nel repository (`README`, `AGENTS.md`, `CLAUDE.md`, `CONTRIBUTING.md`).

Se un dato non è deducibile dal repository, l'agente lo chiede durante la pianificazione del task. Non crea file di configurazione del workflow nel progetto. Le istruzioni già presenti nel repository sono lette come contesto, ma non sono obbligatorie.

### Divieti universali del progetto

- Non modificare autenticazione, autorizzazioni o permessi senza revisione dedicata.
- Non cambiare lo schema del database senza migrazione versionata e reversibile.
- Non modificare file senza aver capito quali moduli sono coinvolti.
- Non introdurre fallback o failover che nascondono errori durante lo sviluppo.
- Non inserire segreti, credenziali o dati reali di clienti nel repository.

## 2. Workflow obbligatorio

Ogni attività segue questo ciclo, senza saltare passi.

### 2.1 Validazione e prodotto

Prima di scrivere codice per una funzionalità nuova o una modifica significativa:

1. Verifica che il problema esista e che l'utente sia chiaro.
2. Scrivi un PRD breve: obiettivo, utenti, ambito ora/dopo, criteri di accettazione, rischi.
3. Disegna il flusso utente principale: entrata, azioni, successo, errori, passo successivo.
4. Registra la scelta dello stack e il motivo.

Per correzioni piccole e manutenzione dichiara comunque obiettivo, comportamento atteso e verifica.

### 2.2 Pianificazione (plan mode)

- Analizza il repository senza modificarlo e produce un piano scritto: obiettivo, approccio, file coinvolti, rischi, verifica prevista.
- Suddividi il piano in **slice piccoli e verticali**, ognuno con criteri di accettazione e verifica.
- Chiedi conferma all'utente prima di modificare file, salvo richiesta esplicita di procedere direttamente.

### 2.3 Implementazione

- Crea o usa un branch dedicato.
- Modifica solo ciò che serve al piano approvato: nessuna modifica speculativa o fuori scope.
- Segui stile e convenzioni del repository.
- Aggiungi o aggiorna test per ogni cambiamento di comportamento.
- Prima di operazioni distruttive su dati: backup verificato e migrazione reversibile.

### 2.4 Debug sistematico

- Riproduci il problema e descrivilo con Given-When-Then.
- Lavora su un bug alla volta; elenca ipotesi e prove.
- Applica la correzione minima nel livello responsabile.
- Aggiungi un test di regressione quando possibile.
- Dopo 3 tentativi falliti sulla stessa ipotesi, fermati e rivaluta con il team.

### 2.5 Verifica

- Esegui build, test e lint disponibili e riporta i comandi eseguiti con l'esito.
- Verifica i flussi core, le regressioni, i casi limite e la gestione errori.
- Controlla che non siano stati introdotti segreti o credenziali.
- Nessuna attività è conclusa senza prova registrata.

### 2.6 Revisione

- Rileggi il diff completo prima di aprire la pull request.
- Controlla correttezza, codice morto, commenti in italiano, test e documentazione.
- Correggi quanto trovato prima di proseguire.

### 2.7 Commit e pull request

- Commit in **Conventional Commits in italiano**, business-friendly.
- Un commit per cambiamento logico.
- Compila il template della pull request in tutte le sue voci con obiettivo, modifiche, verifica, rischi e limiti.
- Una PR per obiettivo, diff piccolo e leggibile.

### 2.8 Merge e chiusura

- La PR è pronta per il merge solo con: build e test verdi, review approvata, checklist completa, nessun conflitto.
- Dopo il merge aggiorna documentazione, changelog e decision log se necessario.

## 3. Commenti in italiano

Tutti i commenti nel codice, nei test, nei file di configurazione e nelle migrazioni sono scritti **in italiano corretto**, comprensibili a un team di sviluppo.

- Spiega il **perché**, non il **cosa** ovvio. Evita commenti che ripetono il codice.
- Commenta ogni funzione, classe o modulo pubblico con una breve descrizione dello scopo e dei parametri/valori di ritorno rilevanti.
- Documenta scelte non ovvie, vincoli, effetti collaterali e TODO con un riferimento al ticket quando esiste (`// TODO(ABC-123): ...`).
- Mantieni i commenti aggiornati quando cambi il codice; rimuovi quelli obsoleti.
- Non usare abbreviazioni criptiche; frasi brevi e chiare, senza errori di ortografia.

## 4. Commit business-friendly in italiano

Formato: **Conventional Commits** con descrizione in italiano.

```text
< tipo >(< ambito >): < descrizione breve in italiano, minuscolo, imperativo >
```

- Tipi ammessi: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`.
- Oggetto in italiano, massimo ~72 caratteri, senza punto finale.
- Spiega il valore per il business o per il team, non solo il dettaglio tecnico.
- Corpo opzionale in italiano quando serve contesto: cosa cambia e perché.
- Un commit per cambiamento logico; niente commit giganti o messaggi generici tipo "fix" o "aggiornamento".
- Dettagli ed esempi: `commit-convention.md` del plugin.

Esempio: `feat(report): aggiunta esportazione mensile in PDF`

## 5. Sicurezza e dati

- Chiavi API, password e token non vanno mai scritti nel codice: usa variabili d'ambiente o un gestore di segreti.
- `.env` e i file con credenziali restano in `.gitignore`; versiona solo `.env.example` senza valori reali.
- Non loggare dati personali, token o credenziali.
- Prima di modificare uno schema dati: migrazione versionata, piano di rollback e backup verificato.
- Esegui un backup prima di qualsiasi operazione distruttiva su database o dati utente.
- I permessi minimi sono la regola: niente chiavi amministrative se non servono.

## 6. Controllo costi

- Usa modelli più economici per stile, refactoring meccanico e correzioni piccole.
- Riserva i modelli più capaci ad architettura, debug difficile e decisioni di prodotto.
- Per ritocchi banali valuta la modifica manuale invece di generare codice.
- Usa chiavi API separate per progetto quando possibile e tieni traccia dei costi.
- Non ripetere contesti enormi se non servono al task corrente.

## 7. Divieti

- Non saltare la validazione del problema e la fase di pianificazione.
- Non scrivere commenti in inglese o altri linguaggi.
- Non creare commit con messaggi in inglese o non descrittivi.
- Non fare push diretti sul branch principale.
- Non dichiarare un'attività conclusa senza aver verificato build, test e checklist PR.
- Non inserire segreti, credenziali o file temporanei nel diff.

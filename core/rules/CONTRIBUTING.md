# Linee guida per contribuire

Questo repository segue lo standard aziendale definito nel **Team Workflow**.

## Ciclo di lavoro

1. **Validazione e prodotto**: prima di una funzionalità nuova, verifica il problema, scrivi un PRD breve e disegna il flusso utente. Per attività non banali, apri prima una issue o un piano approvato.
2. **Pianificazione**: prima di scrivere codice, descrivi obiettivo, approccio, file coinvolti, rischi e verifica prevista; suddividi in slice piccoli.
3. **Implementazione**: branch dedicato, modifiche circoscritte all'obiettivo, codice e commenti coerenti con il progetto esistente.
4. **Debug**: riproduci il problema, isola la causa, un bug alla volta, aggiungi un test di regressione.
5. **Verifica**: esegui build, test e lint; verifica flussi core, regressioni e casi limite. Registra comandi ed esiti.
6. **Revisione**: rileggi il diff completo prima di aprire la pull request. Cerca errori, codice morto, commenti mancanti o non conformi.
7. **Pull request**: compila il template, verifica che build e test passino, richiedi review.
8. **Merge e chiusura**: il merge avviene solo con review approvata, checklist completa e controlli verdi. Dopo il merge, chiudi eventuali attività collegate e aggiorna la documentazione.

## Branch

- `feature/<nome-breve>` per nuove funzionalità
- `fix/<nome-breve>` per correzioni
- `docs/<nome-breve>`, `chore/<nome-breve>` per manutenzione

Nomi brevi, in italiano o inglese, minuscoli, con trattini.

## Commit

Formato **Conventional Commits in italiano**, business-friendly. Dettagli ed esempi completi in [`docs/commit-convention.md`](docs/commit-convention.md).

Regole rapide:

- oggetto in italiano, imperativo, minuscolo, senza punto finale, massimo ~72 caratteri;
- un commit per cambiamento logico;
- spiega il valore per il business o per il team, non solo il dettaglio tecnico;
- niente messaggi generici ("aggiornamento", "fix", "wip").

Esempi corretti:

```text
feat(autenticazione): aggiunto accesso con Microsoft 365
fix(fatturazione): corretto arrotondamento imponibile nelle note di credito
docs(readme): aggiornate istruzioni di avvio per nuovi sviluppatori
refactor(ordini): estratta logica di calcolo totali in servizio dedicato
```

Esempi da evitare:

```text
update
fix bug
modifiche varie
Refactor OrdersService and add helper
```

## Commenti

Tutti i commenti al codice e alla configurazione sono **in italiano**, chiari per un team di sviluppo.

- Descrivi lo scopo di funzioni, classi e moduli pubblici.
- Spiega il perché di scelte non ovvie, vincoli e effetti collaterali, non ciò che il codice già dice.
- Mantieni i commenti sincronizzati con il codice e rimuovi quelli obsoleti.
- Usa `TODO(ticket): descrizione` per le attività residue.
- Scrivi frasi brevi, corrette, senza abbreviazioni criptiche.

## Sicurezza e dati

- Non versionare `.env`, segreti o credenziali; aggiorna `.gitignore` quando serve.
- Non loggare token o dati personali.
- Prima di una modifica distruttiva su database: backup verificato e migrazione reversibile.
- Non cambiare autenticazione o permessi senza revisione dedicata.

## Documentazione

- Le decisioni importanti si registrano in `docs/decision-log.md`.
- Le lezioni riutilizzabili si annotano in `docs/learning-log.md`.
- Il PRD e il flusso utente vivono in `docs/` e vanno aggiornati quando cambia il comportamento.

## Pull request

- Una PR per obiettivo, diff il più possibile piccolo e leggibile.
- Compila il template `.github/PULL_REQUEST_TEMPLATE.md` senza lasciare voci vuote.
- Includi come è stata verificata la modifica (test, comandi eseguiti, prove manuali).
- Nessun file temporaneo, segreto o credenziale nel diff.
- Push diretti sul branch principale sono vietati: usare sempre una pull request.

## Revisione

Chi rivede controlla in particolare:

- correttezza funzionale e presenza di test/verifiche;
- commenti in italiano, utili ed essenziali;
- commit conformi allo standard;
- diff pulito, senza modifiche fuori scope;
- sicurezza, migrazioni e documentazione aggiornate.

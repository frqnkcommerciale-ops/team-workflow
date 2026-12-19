# Linee guida per contribuire

Questo repository segue lo standard aziendale definito nel **Team Workflow**.

## Ciclo di lavoro

1. **Pianificazione**: prima di scrivere codice, descrivi obiettivo, approccio, file coinvolti, rischi e verifica prevista. Per attività non banali, apri prima una issue o un piano approvato.
2. **Implementazione**: branch dedicato, modifiche circoscritte all'obiettivo, codice e commenti coerenti con il progetto esistente.
3. **Revisione**: rileggi il diff completo prima di aprire la pull request. Cerca errori, codice morto, commenti mancanti o non conformi.
4. **Pull request**: compila il template, verifica che build e test passino, richiedi review.
5. **Merge e chiusura**: il merge avviene solo con review approvata, checklist completa e CI verde (quando presente). Dopo il merge, chiudi eventuali attività collegate.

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

```
feat(autenticazione): aggiunto accesso con Microsoft 365
fix(fatturazione): corretto arrotondamento imponibile nelle note di credito
docs(readme): aggiornate istruzioni di avvio per nuovi sviluppatori
refactor(ordini): estratta logica di calcolo totali in servizio dedicato
```

Esempi da evitare:

```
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
- diff pulito, senza modifiche fuori scope.

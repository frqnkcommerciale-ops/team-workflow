# AGENTS.md — Regole di lavoro del progetto

Queste regole sono **vincolanti** per ogni agente AI che lavora su questo repository. Valgono per ogni attività: nuove funzionalità, correzioni, refactoring, documentazione, configurazione.

## 1. Workflow obbligatorio

Ogni attività segue questo ciclo, senza saltare passi:

1. **Pianificazione (plan mode)**
   - Prima di modificare qualsiasi file, analizza il repository e produci un piano scritto: obiettivo, file coinvolti, passi, rischi, verifica prevista.
   - Chiedi conferma all'utente prima di uscire dalla pianificazione, salvo richiesta esplicita di procedere direttamente.
   - Per attività grandi, suddividi il piano in task verificabili.
2. **Implementazione**
   - Modifica solo ciò che serve al piano approvato. Niente modifiche speculative o cambiamenti fuori scope.
   - Segui lo stile e le convenzioni già presenti nel repository.
   - Scrivi test o verifica manuale per ogni cambiamento di comportamento.
3. **Revisione**
   - Prima di creare la pull request, rileggi il diff completo (`git diff`): cerca bug, codice morto, commenti mancanti o non in italiano, modifiche non pertinenti.
   - Se disponibile, esegui un controllo con un subagent revisore dedicato.
4. **Pull request**
   - Un solo argomento per pull request; diff piccolo e leggibile.
   - Compila il template della PR (`.github/PULL_REQUEST_TEMPLATE.md`) con tutte le voci spuntate.
   - Titolo della PR in italiano, business-friendly, coerente con il commit principale.
5. **Merge e chiusura**
   - La PR è pronta per il merge solo quando: build e test passano, review approvata, checklist completa, nessun conflitto.
   - Dopo il merge, chiudi le attività residue e aggiorna la documentazione se necessario.

## 2. Commenti in italiano

Tutti i commenti nel codice, nei test, nei file di configurazione e nelle migrazioni sono scritti **in italiano corretto**, comprensibili a un team di sviluppo.

- Spiega il **perché**, non il **cosa** ovvio. Evita commenti che ripetono il codice.
- Commenta ogni funzione, classe o modulo pubblico con una breve descrizione dello scopo e dei parametri/valori di ritorno rilevanti.
- Documenta scelte non ovvie, vincoli, effetti collaterali e TODO con un riferimento al ticket quando esiste (`// TODO(ABC-123): ...`).
- Mantieni i commenti aggiornati quando cambi il codice; rimuovi quelli obsoleti.
- I commenti vanno scritti in italiano anche se il resto del progetto usa l'inglese per gli identificatori.
- Non usare abbreviazioni criptiche; frasi brevi e chiare, senza errori di ortografia.

## 3. Commit business-friendly in italiano

Formato: **Conventional Commits** con descrizione in italiano.

```
< tipo >(< ambito >): < descrizione breve in italiano, minuscolo, imperativo >
```

- Tipi ammessi: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `style`, `build`, `ci`.
- Oggetto in italiano, massimo ~72 caratteri, senza punto finale.
- Spiega il valore per il business o per il team, non solo il dettaglio tecnico.
- Corpo opzionale in italiano quando serve contesto: cosa cambia e perché.
- Un commit per cambiamento logico; niente commit giganti o messaggi generici tipo "fix" o "aggiornamento".
- Dettagli ed esempi: `docs/commit-convention.md`.

Esempio: `feat(report): aggiunta esportazione mensile in PDF`

## 4. Pull request

- Branch dedicato, pull request sempre verso il branch principale (o branch di integrazione concordato).
- Nessun file temporaneo, di debug, segreto o credenziale nel diff.
- La PR descrive: obiettivo, cosa cambia, come è stata verificata, eventuali rischi o limiti.
- Le modifiche non richieste vanno rimosse prima di aprire la PR.

## 5. Divieti

- Non saltare la fase di pianificazione.
- Non scrivere commenti in inglese o altri linguaggi.
- Non creare commit con messaggi in inglese o non descrittivi.
- Non fare push diretti sul branch principale.
- Non dichiarare un'attività conclusa senza aver verificato build, test e checklist PR.

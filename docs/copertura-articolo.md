# Copertura articolo "Vibecoding Tips: The Ultimate Collection"

Fonte: https://karozieminski.substack.com/p/vibecoding-tips-the-ultimate-collection

Legenda priorità:
- **P0**: manca e va aggiunto nello step 2 prima del plugin.
- **P1**: utile per l'automazione e i comandi.
- **P2**: rifinitura, documentazione o supporto.

| # | Consiglio articolo | Cosa dice l'articolo | Stato attuale | Gap / azione | Priorità |
| --- | --- | --- | --- | --- | --- |
| 1 | Start With the Right Mindset | L'AI è un copilota: servono vision, decisioni di prodotto, design e qualità. | Implicito nel piano e nella revisione. | Aggiungere un gate iniziale su vision, decisioni e definizione di "fatto". | P0 |
| 2 | Validate Before You Build | Verificare che il problema esista prima di scrivere codice. | Assente. | Domande di validazione prima della pianificazione; niente feature senza problema utente. | P0 |
| 3 | Map User Flows First | Disegnare il flusso utente: login, dashboard, azioni, errori, logout. | Assente. | Template flusso utente con stati successo/errore e next step. | P0 |
| 4 | Choose Your Stack | Scegliere gli strumenti in base all'idea e all'esperienza del team. | Assente. | Sezione stack scelta e motivata nel file regole del progetto. | P0 |
| 5 | Craft Solid Prompts | Fornire contesto, file coinvolti, errore atteso, esempi e istruzioni negative. | Parziale: solo piano strutturato. | Template prompt e regole: contesto, target, vincoli, cose da non fare. | P0 |
| 6 | Write Your PRD | PRD con obiettivo, utenti, funzionalità, stack, criteri e rischi. | Assente. | Template PRD breve e comando dedicato. | P0 |
| 7 | Create Rules for Your AI | File regole vivo con stack, standard, cartelle, naming, design, divieti. | Presente in parte: workflow, commenti, commit, PR. | Aggiungere stack, struttura cartelle, naming, design e sezione "cosa non fare". | P0 |
| 8 | Set Up Version Control in GitHub | Repo da subito, branch per feature, commit frequenti, merge solo dopo test. | Buono: branch, commit, PR e merge dopo verifica. | Uniformare naming (`fix/` contro `bugfix/`), confermare commit frequenti e merge solo post-verifica. | P1 |
| 9 | Organize Your Docs | Documentazione ordinata e aggiornata. | Assente. | Struttura `docs/` con decision log, changelog e learning log. | P1 |
| 10 | Secure Your Sensitive Data | Segreti in `.env`, `.gitignore`, niente credenziali nel codice. | Solo divieto generico nel diff. | Regola `.env`/`.gitignore`, secret scan su diff staged, template in `.gitignore`. | P0 |
| 11 | Backup Your Database | Backup prima di operazioni rischiose; migrazioni versionate. | Assente. | Regola esplicita backup e migrazioni prima di modifiche distruttive. | P1 |
| 12 | Build in Small Slices | Task piccoli, verificabili e con vittorie frequenti. | Parziale: piano in task verificabili e modifiche minime. | Regola slice end-to-end con criteri di accettazione per ogni slice. | P0 |
| 13 | Debug Systematically | Riproduzione, Given-When-Then, un bug alla volta, errori visibili, log, verifica. | Assente. | Skill/comando debug con procedura, log riproducibile e limite tentativi prima di rollback. | P0 |
| 14 | Test Before Shipping | Test interni, beta utenti, flussi core, regressioni. | Parziale: build, test e lint disponibili. | Matrice di verifica: flussi core, regressioni, test manuale, criterio "nessuna affermazione senza evidenza". | P0 |
| 15 | Control Your Costs | Chiavi API separate, edit manuali per ritocchi, modello adatto al task. | Assente. | Regole costo: modello per complessità, edit manuali per modifiche banali, chiavi separate. | P1 |
| 16 | Keep Learning | Capire il codice aiuta a dirigere l'AI e a mantenere il prodotto. | Assente. | Learning log e spiegazioni nelle review delle modifiche complesse. | P2 |

## Sintesi

Copertura attuale: parziale o buona su 4 punti (1, 5, 8, 12, 14 in parte), assente su 11 punti.
Priorità per lo step 2: prodotto e requisiti (punti 1, 2, 3, 4, 6), regole AI complete (punto 7), sicurezza (punto 10), debug (punto 13), verifica (punto 14).

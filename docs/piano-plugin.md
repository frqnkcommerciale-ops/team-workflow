# Piano plugin Team Workflow

## 1. Obiettivo

Trasformare il repository `team-workflow` (ex `company-playbook`) in un plugin **globale** installabile e versionato per **Claude CLI** e **OpenCode CLI**, che permetta a un'azienda di applicare lo stesso workflow a ogni progetto senza file di configurazione da compilare: prodotto, pianificazione, sviluppo a piccoli passi, verifica, revisione, commit e pull request.

Lo step 1 copre analisi e design. Non include ancora l'implementazione del plugin.

## 2. Stato attuale

- Repository pubblico `https://github.com/frqnkcommerciale-ops/team-workflow`, branch `main`.
- Nucleo pronto in `core/`: skill `team-workflow` e `team-debug`, linee guida globali `GUIDELINES.md`, convenzione commit, template interni e test Node.js.
- La skill è attiva in OpenCode perché copiata manualmente in `C:\Users\frqnk\.config\opencode\skills\company-workflow` (vecchio nome, da migrare).
- Non esistono ancora manifest, comandi, subagenti, hook o script di installazione per Claude CLI e OpenCode CLI.
- Nelle prossime fasi gli adattatori devono distribuire il nucleo senza richiedere file o compilazioni per progetto.

## 3. Cosa va aggiunto

### P0 — Nucleo essenziale

1. Gate prodotto iniziale: validazione, vision, decisioni, definizione di "fatto".
2. User flow e PRD breve con criteri di accettazione.
3. Linee guida globali complete: workflow, commenti, commit, divieti, sicurezza e rilevamento automatico del progetto.
4. Pianificazione a slice piccole e verificabili.
5. Procedura di debug sistematico.
6. Verifica obbligatoria con evidenza: build, test, lint, flussi core, regressioni.
7. Sicurezza: `.env`, `.gitignore`, secret scan, backup database e migrazioni.

### P1 — Automazione e costi

1. Comandi riusabili: `/team-plan`, `/team-prd`, `/team-debug`, `/team-review`, `/team-pr`.
2. Subagente revisore e verificatore.
3. Hook di sicurezza: scan segreti, blocco push diretto sul branch principale.
4. Regole di controllo costi: modello adatto al task, edit manuali per ritocchi banali, chiavi API separate.
5. Struttura `docs/` standard con decision log e changelog.

### P2 — Piattaforma e apprendimento

1. Learning log e spiegazione delle modifiche complesse.
2. Installer/aggiornamento automatico e versione del plugin.
3. Test di parità di comportamento tra i due CLI.

Dettaglio puntuale: [`docs/copertura-articolo.md`](copertura-articolo.md).

## 4. Architettura target proposta

```text
team-workflow/
├── core/
│   ├── skills/
│   │   ├── team-workflow/SKILL.md
│   │   └── team-debug/SKILL.md
│   ├── rules/              # GUIDELINES.md globali, commit-convention.md, divieti
│   ├── templates/          # PRD, user flow, PR, checklist
│   └── docs/               # commit convention, decision log
├── adapters/
│   ├── claude/             # manifest e integrazioni Claude CLI
│   └── opencode/           # integrazioni OpenCode CLI
├── scripts/                # installazione, sync, verifica drift
├── tests/                  # validazione contenuti e parità adattatori
├── docs/
│   ├── piano-plugin.md
│   └── copertura-articolo.md
└── README.md
```

Regola architetturale: il comportamento vive solo in `core/`; gli adattatori traducono formati e capacità del singolo CLI senza duplicare regole.

Nota: i formati esatti di manifest, comandi, agenti e hook vanno verificati sulle documentazioni ufficiali di Claude CLI e OpenCode CLI prima dello step 3.

## 5. Backlog con criteri di accettazione

| ID | Attività | Criterio di accettazione | Fase |
| --- | --- | --- | --- |
| S1-1 | Rinomina repository in `team-workflow` | Cartella `company-playbook` assente; riferimenti aggiornati | Step 1 |
| S1-2 | Documento piano e matrice copertura | `docs/piano-plugin.md` e `docs/copertura-articolo.md` presenti | Step 1 |
| S1-3 | Inventario contenuti attuali | Elenco file, responsabilità e gap presente nel piano | Step 1 |
| S2-1 | Core skill riscritta | Fasi prodotto → piano → slice → implementazione → debug → verifica → review → PR → merge | Step 2 |
| S2-2 | Template prodotto | PRD, user flow e checklist di validazione versionati | Step 2 |
| S2-3 | Linee guida globali | Regole valide per ogni progetto, rilevamento automatico, nessuna compilazione manuale | Step 2 |
| S2-4 | Debug skill | Procedura Given-When-Then, un bug alla volta, limite tentativi e rollback | Step 2 |
| S2-5 | Verifica | Nessuna chiusura attività senza comandi eseguiti ed evidenza | Step 2 |
| S2-6 | Test core | Test automatici su presenza sezioni chiave e assenza duplicazioni | Step 2 |
| S3-1 | Adattatore Claude CLI | Installabile e funzionante con manifest e integrazioni supportate | Step 3 |
| S3-2 | Adattatore OpenCode CLI | Skill e plugin caricati correttamente | Step 3 |
| S3-3 | Parità comportamento | Stessi comandi e stesse regole operative tra i due CLI | Step 3 |
| S4-1 | Installazione pulita | Guida testata su macchina senza configurazione precedente | Step 4 |
| S4-2 | Versione iniziale | Versione `0.1.0`, changelog e tag | Step 4 |

## 6. Roadmap

1. **Step 1 — Analisi e design**: rinomina repository, analisi gap, matrice copertura, backlog e architettura target.
2. **Step 2 — Core condiviso**: skill, template, regole e test indipendenti dal CLI.
3. **Step 3 — Adattatori**: integrazione Claude CLI e OpenCode CLI con parità di comportamento.
4. **Step 4 — Verifica e rilascio**: installazione pulita, test finali, versione e documentazione.

## 7. Rischi e decisioni aperte

- Remoto GitHub: `https://github.com/frqnkcommerciale-ops/team-workflow` (pubblico).
- Copia globale OpenCode con vecchio nome `company-workflow`: va rimossa e sostituita con `team-workflow` in fase di installazione.
- Gli hook di sicurezza dipendono dal CLI: vanno implementati come funzionalità opzionali dell'adattatore, non nel core.
- Il controllo costi è una regola di comportamento, non un sistema di billing: serve solo documentazione operativa nel core.

## 8. Criteri di completamento step 1

- [x] Repository rinominato da `company-playbook` a `team-workflow`.
- [x] Riferimenti interni aggiornati.
- [x] Analisi stato attuale e gap rispetto ai 16 consigli dell'articolo.
- [x] Matrice di copertura versionata.
- [x] Backlog P0/P1/P2 con criteri di accettazione.
- [x] Architettura target e roadmap.
- [x] Rischi e decisioni aperte registrati.

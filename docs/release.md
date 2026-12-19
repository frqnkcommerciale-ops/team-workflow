# Rilascio e pubblicazione npm

Il repository usa il versionamento semantico (`X.Y.Z`), i tag Git con prefisso `v` (per esempio `v0.1.0`) e la pubblicazione automatica su npm tramite GitHub Actions. Ogni push su `main` e ogni pull request verso `main` vengono verificati dal workflow `Verifica`.

## Configurazione una volta sola

1. Crea un token npm granulare con permesso di pubblicazione per il pacchetto `team-workflow`, opzione `Bypass two-factor authentication (2FA)` attiva e una scadenza annotata.
2. Salvalo come secret GitHub `NPM_TOKEN` nel repository `frqnkcommerciale-ops/team-workflow`:
   ```powershell
   gh secret set NPM_TOKEN --repo frqnkcommerciale-ops/team-workflow
   ```
   Non salvare mai il token nel repository. Ruota il token prima della scadenza ripetendo questo passaggio.
3. Verifica che il workflow `Pubblica su npm` sia visibile nella scheda Actions.

Il workflow usa `NPM_TOKEN` per l'autenticazione su npm e `id-token: write` per firmare la pubblicazione con provenance GitHub. Se abiliti la 2FA sull'account, valuta di passare a trusted publishing OIDC dopo la prima pubblicazione.

## Procedura di rilascio

1. Aggiorna la versione in `package.json` e sposta le voci di `CHANGELOG.md` da `Non rilasciato` alla nuova versione con la data del rilascio.
2. Allinea gli adattatori e verifica tutto:
   ```powershell
   npm run sync
   npm test
   npm run sync -- --check
   ```
3. Apri e unisci la pull request sul branch `main`.
4. Dalla copia locale di `main`, pulita e allineata a `origin/main`, crea tag e release GitHub:
   ```powershell
   .\scripts\rilascia.ps1 0.1.0
   ```
   Lo script verifica che la versione coincida con `package.json`, che il branch sia `main` e allineato a `origin/main`, che l'albero sia pulito e che il tag non esista. Poi crea il tag `v0.1.0`, lo invia a GitHub e crea la release pubblica con le note generate dalla storia dei commit.
5. La pubblicazione della release avvia il workflow `Pubblica su npm`, che esegue test e controllo adattatori, verifica tag e versione e pubblica il pacchetto con `npm publish --provenance --access public`.
6. Verifica l'esito:
   ```powershell
   npm view team-workflow version
   npx team-workflow --help
   ```
   Controlla anche la scheda Actions, la pagina Releases del repository e la pagina npm del pacchetto. Con lo staged publishing di npm, subito dopo la pubblicazione può comparire il segnaposto `0.0.0-stage` e la nuova versione può richiedere qualche minuto o l'approvazione del maintainer dalla sezione `Staged Packages`.

Se una release GitHub non avvia il workflow, avvialo manualmente dalla scheda Actions dopo aver verificato che la versione di `package.json` non sia già presente su npm: il registro rifiuta versioni già pubblicate.

## Numeri di versione

- `X.Y.Z+1`: correzioni compatibili.
- `X.Y+1.0`: nuove funzionalità compatibili.
- `X+1.0.0`: cambiamenti non compatibili.

## Licenza

Il pacchetto è distribuito con licenza MIT; il testo è in [`LICENSE`](../LICENSE).

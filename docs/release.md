# Rilascio e pubblicazione npm

Il repository segue il versionamento semantico (`X.Y.Z`) e usa tag Git con prefisso `v`, per esempio `v0.1.0`. La pubblicazione su npm parte da GitHub Actions. Ogni push su `main` e ogni pull request verso `main` passano dal workflow `Verifica`.

## Configurazione una volta sola

1. Crea un token npm granulare per il pacchetto `team-workflow`, con permesso di pubblicazione, `Bypass two-factor authentication (2FA)` attivo e una scadenza annotata.
2. Salvalo come secret GitHub `NPM_TOKEN` nel repository `frqnkcommerciale-ops/team-workflow`:
   ```powershell
   gh secret set NPM_TOKEN --repo frqnkcommerciale-ops/team-workflow
   ```
   Non salvare mai il token nel repository. Prima della scadenza generane uno nuovo e ripeti questo passaggio.
3. Controlla che il workflow `Pubblica su npm` compaia nella scheda Actions.

Il workflow si autentica su npm con `NPM_TOKEN` e usa `id-token: write` per firmare la pubblicazione con provenance GitHub. Se l'account ha la 2FA attiva, dopo la prima pubblicazione puoi passare a trusted publishing OIDC.

## Procedura di rilascio

1. Aggiorna la versione in `package.json`. In `CHANGELOG.md`, sposta le voci da `Non rilasciato` alla nuova versione e aggiungi la data.
2. Rigenera gli adattatori e verifica tutto:
   ```powershell
   npm run sync
   npm test
   npm run sync -- --check
   ```
3. Apri e unisci la pull request su `main`.
4. Portati sulla copia locale di `main`, pulita e allineata a `origin/main`, e crea tag e release GitHub:
   ```powershell
   .\scripts\rilascia.ps1 0.1.0
   ```
   Lo script controlla che la versione corrisponda a `package.json`, che il branch sia `main` e allineato a `origin/main`, che l'albero sia pulito e che il tag non esista. Se i controlli passano, crea il tag `v0.1.0`, lo invia a GitHub e crea la release pubblica con le note generate dalla storia dei commit.
5. Creando la release parte il workflow `Pubblica su npm`. Esegue test e controllo adattatori, verifica tag e versione, poi pubblica con `npm publish --provenance --access public`.
6. Controlla l'esito:
   ```powershell
   npm view team-workflow version
   npx team-workflow --help
   ```
   Guarda anche la scheda Actions, la pagina Releases del repository e la pagina npm del pacchetto. Con lo staged publishing di npm, subito dopo la pubblicazione può comparire il segnaposto `0.0.0-stage` e la nuova versione può richiedere qualche minuto o l'approvazione del maintainer dalla sezione `Staged Packages`.

Se una release GitHub non avvia il workflow, avvialo a mano dalla scheda Actions. Prima controlla che la versione di `package.json` non sia già su npm: il registro rifiuta versioni già pubblicate.

## Numeri di versione

- `X.Y.Z+1`: correzioni compatibili.
- `X.Y+1.0`: nuove funzionalità compatibili.
- `X+1.0.0`: cambiamenti non compatibili.

## Licenza

Il pacchetto è distribuito con licenza MIT. Il testo è in [`LICENSE`](../LICENSE).

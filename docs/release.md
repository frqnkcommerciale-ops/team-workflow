# Rilascio

Il repository usa il versionamento semantico (`X.Y.Z`) e i tag Git con prefisso `v`, per esempio `v0.1.0`.

## Procedura

1. Aggiorna `CHANGELOG.md` spostando le voci da `Non rilasciato` alla nuova versione.
2. Verifica che il branch principale sia aggiornato e che i controlli passino.
3. Esegui lo script di rilascio:

   ```powershell
   .\scripts\rilascia.ps1 0.1.0
   ```

   Lo script crea il tag `v0.1.0`, lo invia a GitHub e crea la release pubblica con le note generate dalla storia dei commit.

4. Controlla la release nella pagina Releases del repository e verifica gli asset, quando in futuro saranno prodotti dal plugin.

## Regole versione

- `0.x.y`: fase iniziale, interfaccia e struttura possono cambiare.
- `1.0.0`: plugin stabile per Claude CLI e OpenCode CLI.
- `X.Y.Z+1`: correzioni compatibili.
- `X.Y+1.0`: nuove funzionalità compatibili.
- `X+1.0.0`: cambiamenti non compatibili.

## Note

- Il repository è pubblico: non inserire segreti, credenziali o configurazioni personali.
- Licenza del progetto ancora da scegliere prima del primo rilascio pubblico.

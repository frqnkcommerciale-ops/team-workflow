---
name: team-debug
description: >
  Procedura di debug sistematico per bug, test rossi e comportamenti
  inattesi: riproduzione con Given-When-Then, isolamento della causa, un bug
  alla volta, correzione minima, test di regressione e verifica finale. Usare
  quando qualcosa non funziona o non si capisce perché.
---

# Debug sistematico

Usa questa skill quando incontri un bug, un test che fallisce, una regressione o un comportamento diverso da quello atteso.

## 1. Riproduci e descrivi

Scrivi un report breve:

```text
Comportamento atteso: ...
Comportamento osservato: ...
Dati e ambiente: ...
Passi di riproduzione: ...
Given: <stato iniziale>
When: <azione>
Then: <risultato atteso>
Evidenza: <errore, log, screenshot, test>
```

Regole:
- Riproduci il problema prima di modificare codice.
- Riduci il caso al più piccolo input che riproduce l'errore.
- Un bug alla volta: una sola anomalia per volta.
- Registra sempre l'errore completo: non troncarlo.

## 2. Isola la causa

1. Elenca 2-3 ipotesi ordinate per probabilità.
2. Per ogni ipotesi indica la prova che la conferma o la smentisce.
3. Ispeziona i file coinvolti senza modifiche speculative.
4. Se esiste logica di fallback o failover che nasconde l'errore, disattivala o commentala in sviluppo per vedere l'errore vero.
5. Controlla input, stato, confini tra moduli ed errori gestiti troppo silenziosamente.

## 3. Correggi

1. Applica la correzione minima nel livello responsabile del bug.
2. Non allargare il diff ad aree non collegate.
3. Non rimuovere controlli o gestione errori solo per far passare il test.
4. Aggiungi o aggiorna un test di regressione che falliva prima della correzione.

## 4. Verifica

1. Esegui il caso di riproduzione originale.
2. Esegui il test di regressione.
3. Esegui i test completi e la build/lint disponibili.
4. Controlla che altri flussi core non siano rotti.
5. Aggiorna documentazione o learning log se hai imparato qualcosa di riutilizzabile.

## Limite tentativi

- Dopo **3 tentativi falliti** sulla stessa ipotesi, fermati.
- Riassumi cosa hai provato, cosa hai osservato e cosa resta incerto.
- Chiedi contesto al team oppure formula ipotesi diverse prima di nuove modifiche.
- Non accumulare correzioni speculative per compensare ipotesi sbagliate.

## Divieti

- Non nascondere errori con fallback silenziosi durante lo sviluppo.
- Non modificare test esistenti per nascondere un fallimento, salvo test errato dimostrato.
- Non cambiare autenticazione, permessi o schema dati senza migrazione e revisione.
- Non dichiarare risolto un bug senza prova della riproduzione originale superata.

// Plugin OpenCode CLI Team Workflow: comando /team-toggle per attivare o disattivare le linee guida nella sessione corrente.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = dirname(fileURLToPath(import.meta.url))
const chiaveIstruzione = 'team-workflow'
const sessioniAttive = new Set()
const operazioniInCorso = new Map()

/** Composizione del testo di contesto globale letto dai file del plugin. */
function leggiContesto() {
  const lineeGuida = readFileSync(join(radice, 'rules', 'GUIDELINES.md'), 'utf8')
  const convenzioneCommit = readFileSync(join(radice, 'rules', 'commit-convention.md'), 'utf8')
  return [
    'Stai usando il plugin globale Team Workflow. Applica queste linee guida a ogni progetto senza richiedere file di configurazione.',
    lineeGuida,
    '# Convenzione commit del plugin',
    convenzioneCommit,
  ].join('\n\n')
}

/** Estrazione delle voci dal risultato di instructions.entry.list, indipendentemente dalla forma. */
function vociIstruzioni(risultato) {
  if (Array.isArray(risultato)) return risultato
  if (Array.isArray(risultato?.entries)) return risultato.entries
  if (Array.isArray(risultato?.items)) return risultato.items
  if (Array.isArray(risultato?.instructions)) return risultato.instructions
  return []
}

/** Controllo della presenza dell'istruzione Team Workflow per una sessione. */
async function istruzionePresente(ctx, sessionID) {
  const entries = ctx?.session?.instructions?.entry
  if (entries?.list) {
    try {
      const voci = vociIstruzioni(await entries.list({ sessionID }))
      return voci.some((voce) => (voce?.key ?? voce?.name) === chiaveIstruzione)
    } catch {
      // In caso di errore dell'API si usa lo stato in memoria come fallback.
    }
  }
  return sessioniAttive.has(sessionID)
}

/** Inverte lo stato Team Workflow della sessione e aggiunge la conferma visibile nel transcript. */
async function invertiSessione(ctx, sessionID) {
  const entries = ctx?.session?.instructions?.entry
  const attiva = await istruzionePresente(ctx, sessionID)
  if (attiva) {
    if (entries?.remove) await entries.remove({ sessionID, key: chiaveIstruzione })
    sessioniAttive.delete(sessionID)
    if (ctx?.session?.synthetic) {
      await ctx.session.synthetic({
        sessionID,
        text: 'Team Workflow: OFF',
        description: 'Team Workflow: OFF',
      })
    }
    return
  }
  if (entries?.put) {
    await entries.put({ sessionID, key: chiaveIstruzione, value: leggiContesto() })
  }
  sessioniAttive.add(sessionID)
  if (ctx?.session?.synthetic) {
    await ctx.session.synthetic({
      sessionID,
      text: 'Team Workflow: ON',
      description: 'Team Workflow: ON',
    })
  }
}

export default {
  id: 'team-workflow',
  async setup(ctx) {
    if (!ctx?.command?.transform) return
    await ctx.command.transform((editor) => {
      editor.add({
        name: 'team-toggle',
        description: 'Attiva o disattiva Team Workflow nella sessione corrente',
        execute: async ({ sessionID }) => {
          // Due esecuzioni concorrenti dello stesso comando leggerebbero lo stato prima che l'altra lo aggiorni.
          const inCorso = operazioniInCorso.get(sessionID)
          if (inCorso) return inCorso
          const operazione = invertiSessione(ctx, sessionID).finally(() => {
            if (operazioniInCorso.get(sessionID) === operazione) operazioniInCorso.delete(sessionID)
          })
          operazioniInCorso.set(sessionID, operazione)
          return operazione
        },
      })
    })
  },
}

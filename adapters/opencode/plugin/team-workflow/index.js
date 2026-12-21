// Plugin OpenCode CLI Team Workflow: /team-toggle gestisce le linee guida della sessione e un hook protegge commit e push.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { aggiornaStatoSessione, controllaComandoGit } from './lib/team-workflow.mjs'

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

/** Registra l'hook sui comandi shell, se l'API del plugin lo espone. */
async function registraProtezioneComandi(ctx) {
  if (typeof ctx?.tool?.hook !== 'function') return
  await ctx.tool.hook('execute.before', async (event) => {
    const input = event?.input ?? {}
    const comando = typeof input.command === 'string' ? input.command : typeof input.cmd === 'string' ? input.cmd : ''
    if (!comando) return
    const sessionID = event?.sessionID ?? event?.sessionId
    if (!sessionID || !(await istruzionePresente(ctx, sessionID))) return
    const cwd = input.workdir ?? input.cwd ?? event?.workdir ?? event?.cwd ?? process.cwd()
    const esito = controllaComandoGit({ comando, cwd })
    if (!esito.valido) throw new Error(`Team Workflow: ${esito.errori.join('; ')}`)
  })
}

/** Inverte lo stato Team Workflow della sessione e aggiunge la conferma visibile nel transcript. */
async function invertiSessione(ctx, sessionID) {
  const entries = ctx?.session?.instructions?.entry
  const attiva = await istruzionePresente(ctx, sessionID)
  if (attiva) {
    if (entries?.remove) await entries.remove({ sessionID, key: chiaveIstruzione })
    sessioniAttive.delete(sessionID)
    aggiornaStatoSessione(sessionID, { attiva: false })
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
  aggiornaStatoSessione(sessionID, { attiva: true })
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
    await registraProtezioneComandi(ctx)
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

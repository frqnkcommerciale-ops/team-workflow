// Gestione dello stato della sessione e del contesto globale per gli hook Claude CLI di Team Workflow.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radicePlugin = dirname(dirname(fileURLToPath(import.meta.url)))
const cartellaStato = join(tmpdir(), 'team-workflow')

/** Percorso del file di stato per una sessione Claude. */
function fileStato(sessionId) {
  const nome = String(sessionId || 'sessione-sconosciuta').replace(/[^a-zA-Z0-9_-]/g, '_')
  return join(cartellaStato, `${nome}.json`)
}

/** Lettura dello stato di attivazione; una sessione senza stato è disattivata. */
export function sessioneAttiva(sessionId) {
  const file = fileStato(sessionId)
  if (!existsSync(file)) return false
  try {
    return JSON.parse(readFileSync(file, 'utf8')).attiva === true
  } catch {
    return false
  }
}

/** Scrittura dello stato di attivazione della sessione. */
export function impostaSessione(sessionId, attiva) {
  mkdirSync(cartellaStato, { recursive: true })
  writeFileSync(fileStato(sessionId), JSON.stringify({ attiva }), 'utf8')
}

/** Inversione dello stato di attivazione e restituzione del nuovo valore. */
export function invertiSessione(sessionId) {
  const nuovo = !sessioneAttiva(sessionId)
  impostaSessione(sessionId, nuovo)
  return nuovo
}

/** Lettura del testo di contesto globale del plugin. */
export function leggiContesto() {
  const lineeGuida = readFileSync(join(radicePlugin, 'rules', 'GUIDELINES.md'), 'utf8')
  const convenzioneCommit = readFileSync(join(radicePlugin, 'rules', 'commit-convention.md'), 'utf8')
  return [
    'Stai usando il plugin globale Team Workflow. Applica queste linee guida a ogni progetto senza richiedere file di configurazione.',
    lineeGuida,
    '# Convenzione commit del plugin',
    convenzioneCommit,
  ].join('\n\n')
}

/** Lettura del JSON ricevuto sullo standard input di un hook Claude. */
export function leggiIngressoHook() {
  try {
    return JSON.parse(readFileSync(0, 'utf8'))
  } catch {
    return {}
  }
}

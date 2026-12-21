// Gestione dello stato della sessione e del contesto globale per gli hook Claude CLI di Team Workflow.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { aggiornaStatoSessione, leggiStatoSessione } from '../lib/team-workflow.mjs'

const radicePlugin = dirname(dirname(fileURLToPath(import.meta.url)))

/** Lettura dello stato di attivazione condiviso; una sessione senza stato è disattivata. */
export function sessioneAttiva(sessionId) {
  return leggiStatoSessione(sessionId).attiva === true
}

/** Scrittura dello stato di attivazione della sessione. */
export function impostaSessione(sessionId, attiva) {
  aggiornaStatoSessione(sessionId, { attiva })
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

// Plugin OpenCode CLI Team Workflow: iniezione delle linee guida globali nel contesto di ogni sessione.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = dirname(fileURLToPath(import.meta.url))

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

export default {
  id: 'team-workflow',
  async setup(ctx) {
    // Il contesto viene letto una volta al caricamento del plugin e inserito nel prompt di sistema.
    const contesto = leggiContesto()
    if (ctx?.session?.hook) {
      await ctx.session.hook('context', (event) => {
        event.system.push({ type: 'text', text: contesto })
      })
    }
  },
}

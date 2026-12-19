// Hook Claude CLI SessionStart: aggiunta delle linee guida globali Team Workflow al contesto della sessione.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radicePlugin = dirname(dirname(fileURLToPath(import.meta.url)))

try {
  const lineeGuida = readFileSync(join(radicePlugin, 'rules', 'GUIDELINES.md'), 'utf8')
  const convenzioneCommit = readFileSync(join(radicePlugin, 'rules', 'commit-convention.md'), 'utf8')
  const additionalContext = [
    'Stai usando il plugin globale Team Workflow. Applica queste linee guida a ogni progetto senza richiedere file di configurazione.',
    lineeGuida,
    '# Convenzione commit del plugin',
    convenzioneCommit,
  ].join('\n\n')
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'SessionStart',
        additionalContext,
      },
    }),
  )
} catch {
  // In caso di errore l'hook non blocca la sessione: il plugin resta comunque disponibile tramite skill e comandi.
  process.stdout.write('{}')
}

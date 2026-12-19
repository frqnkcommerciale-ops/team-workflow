// Hook Claude CLI UserPromptSubmit: aggiunge le linee guida globali solo quando Team Workflow è attivo nella sessione.
import { leggiContesto, leggiIngressoHook, sessioneAttiva } from './team-workflow-state.mjs'

const ingresso = leggiIngressoHook()
if (sessioneAttiva(ingresso.session_id)) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'UserPromptSubmit',
        additionalContext: leggiContesto(),
      },
    }),
  )
} else {
  process.stdout.write('{}')
}

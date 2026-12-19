// Hook Claude CLI UserPromptExpansion: intercetta /team-toggle, inverte lo stato della sessione e blocca l'espansione.
import { invertiSessione, leggiIngressoHook } from './team-workflow-state.mjs'

const ingresso = leggiIngressoHook()
if (String(ingresso.command_name || '').endsWith('team-toggle')) {
  const attiva = invertiSessione(ingresso.session_id)
  process.stdout.write(
    JSON.stringify({
      decision: 'block',
      reason: `Team Workflow: ${attiva ? 'ON' : 'OFF'}`,
    }),
  )
} else {
  process.stdout.write('{}')
}

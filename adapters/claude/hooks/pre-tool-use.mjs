// Hook Claude CLI PreToolUse: blocca commit e push non conformi quando Team Workflow è attivo nella sessione.
import { leggiIngressoHook, sessioneAttiva } from './team-workflow-state.mjs'
import { controllaComandoGit } from '../lib/team-workflow.mjs'

const ingresso = leggiIngressoHook()

/** Produce una risposta di diniego per il comando Bash. */
function rispostaBlocco(motivo) {
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `Team Workflow: ${motivo}`,
    },
  })
}

if (sessioneAttiva(ingresso.session_id) && ingresso.tool_name === 'Bash') {
  const comando = ingresso.tool_input?.command
  if (typeof comando === 'string') {
    const cwd = ingresso.cwd || ingresso.tool_input?.workdir || process.cwd()
    const esito = controllaComandoGit({ comando, cwd })
    process.stdout.write(esito.valido ? '{}' : rispostaBlocco(esito.errori.join('; ')))
  } else {
    process.stdout.write('{}')
  }
} else {
  process.stdout.write('{}')
}

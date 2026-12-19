// Hook Claude CLI SessionStart: ogni nuova sessione parte con Team Workflow disattivato.
import { impostaSessione, leggiIngressoHook } from './team-workflow-state.mjs'

const ingresso = leggiIngressoHook()
impostaSessione(ingresso.session_id, false)
process.stdout.write('{}')

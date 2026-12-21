#!/usr/bin/env node
// Installer e aggiornamento da riga di comando per il plugin globale Team Workflow su Claude CLI e OpenCode CLI.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import {
  controllaBranch,
  controllaSegretiStaged,
  dottore,
  leggeContesto,
  validaCommit,
} from '../core/lib/team-workflow.mjs'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const origineOpencode = join(radice, 'adapters', 'opencode')
const sorgenteClaudePredefinita = 'frqnkcommerciale-ops/team-workflow'
const versione = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8')).version

/** Mostra l'aiuto della riga di comando. */
function mostraAiuto() {
  console.log(`Team Workflow ${versione}

Uso:
  npx team-workflow install
  npx team-workflow update
  npx team-workflow check commit "<messaggio>"
  npx team-workflow check branch
  npx team-workflow check secrets
  npx team-workflow check all [--message "<messaggio>"]
  npx team-workflow context [--refresh]
  npx team-workflow doctor [--opencode-dir <cartella>]
  npx github:frqnkcommerciale-ops/team-workflow install

Opzioni:
  --target <all|opencode|claude>  CLI da installare (predefinito: all)
  --opencode-dir <cartella>       Cartella configurazione OpenCode (predefinita: ~/.config/opencode)
  --claude-source <repo>          Sorgente marketplace Claude (predefinita: ${sorgenteClaudePredefinita})
  --message <messaggio>           Messaggio commit per check all
  --refresh                       Rigenera la cache di context
  -v, --version                   Mostra la versione di Team Workflow
  -h, --help                      Mostra questo aiuto
`)
}

/** Percorso globale di configurazione OpenCode, rispettando XDG_CONFIG_HOME. */
function cartellaConfigOpencode() {
  const base = process.env.XDG_CONFIG_HOME || join(homedir(), '.config')
  return join(base, 'opencode')
}

/** Installa plugin OpenCode, skill, comandi e agenti nella configurazione globale. */
function installaOpencode(cartellaConfig) {
  const cartellaPlugin = join(cartellaConfig, 'plugins', 'team-workflow')
  const cartellaSkill = join(cartellaConfig, 'skills')
  const cartellaComandi = join(cartellaConfig, 'commands')
  const cartellaAgenti = join(cartellaConfig, 'agents')

  for (const cartella of [join(cartellaConfig, 'plugins'), cartellaSkill, cartellaComandi, cartellaAgenti]) {
    mkdirSync(cartella, { recursive: true })
  }

  rmSync(cartellaPlugin, { recursive: true, force: true })
  cpSync(join(origineOpencode, 'plugin', 'team-workflow'), cartellaPlugin, { recursive: true })

  for (const skill of readdirSync(join(origineOpencode, 'skills'))) {
    const destinazione = join(cartellaSkill, skill)
    rmSync(destinazione, { recursive: true, force: true })
    cpSync(join(origineOpencode, 'skills', skill), destinazione, { recursive: true })
  }

  for (const cartella of ['commands', 'agents']) {
    for (const file of readdirSync(join(origineOpencode, cartella)).filter((voce) => voce.endsWith('.md'))) {
      cpSync(join(origineOpencode, cartella, file), join(cartellaConfig, cartella, file))
    }
  }

  console.log(`OpenCode: plugin, skill, comandi e agenti installati in ${cartellaConfig}`)
}

/** Verifica che un comando sia disponibile nella shell. */
function comandoDisponibile(comando) {
  const esito = spawnSync(comando, ['--version'], { stdio: 'ignore', shell: process.platform === 'win32' })
  return !esito.error && esito.status === 0
}

/** Installa il plugin globale in Claude CLI tramite marketplace. */
function installaClaude(sorgente) {
  if (!comandoDisponibile('claude')) {
    console.log('Claude CLI non trovato: installazione Claude saltata.')
    return false
  }
  const aggiunta = spawnSync('claude', ['plugin', 'marketplace', 'add', sorgente], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (aggiunta.status !== 0) {
    spawnSync('claude', ['plugin', 'marketplace', 'update', 'team-workflow'], {
      stdio: 'inherit',
      shell: process.platform === 'win32',
    })
  }
  const installazione = spawnSync('claude', ['plugin', 'install', 'team-workflow@team-workflow'], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })
  if (installazione.status !== 0) {
    throw new Error('Installazione in Claude CLI non riuscita.')
  }
  console.log('Claude CLI: plugin team-workflow installato.')
  return true
}

/** Protegge da spazi un argomento passato alla shell di Windows per il comando npx. */
function argomentoShell(argomento) {
  if (process.platform !== 'win32' || !/\s/.test(argomento)) return argomento
  return `"${argomento}"`
}

/** Esegue npx senza passare argomenti a una shell, per evitare warning e problemi di quoting. */
function eseguiNpx(argomenti) {
  if (process.platform === 'win32') {
    const comando = ['npx', ...argomenti.map(argomentoShell)].join(' ')
    return spawnSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', comando], {
      stdio: 'inherit',
    })
  }
  return spawnSync('npx', argomenti, { stdio: 'inherit' })
}

/** Aggiorna Team Workflow eseguendo l'installer dell'ultima versione pubblicata su npm. */
function aggiorna(opzioni) {
  console.log("Aggiornamento di Team Workflow all'ultima versione pubblicata su npm...")
  const esito = eseguiNpx(['--yes', 'team-workflow@latest', 'install', ...opzioni])
  if (esito.error) throw esito.error
  if (esito.status !== 0) throw new Error('Aggiornamento tramite npm non riuscito.')
  console.log('Aggiornamento completato.')
}

/** Legge una opzione con valore dalla riga di comando. */
function valoreOpzione(argomenti, nome) {
  const indice = argomenti.indexOf(nome)
  if (indice === -1) return undefined
  const valore = argomenti[indice + 1]
  if (!valore || valore.startsWith('--')) throw new Error(`Valore mancante per ${nome}`)
  return valore
}

/** Esegue le verifiche determinate richieste dal sottocomando check. */
function eseguiCheck(argomenti) {
  const sotto = argomenti[1]
  if (!['commit', 'branch', 'secrets', 'all'].includes(sotto)) {
    console.error(`Sottocomando check non riconosciuto: ${sotto ?? '(nessuno)'}`)
    process.exit(1)
  }
  const cwd = process.cwd()

  if (sotto === 'commit') {
    const messaggio = argomenti[2]
    if (messaggio === undefined) {
      console.error('Messaggio di commit mancante.')
      process.exit(1)
    }
    const esito = validaCommit(messaggio)
    for (const errore of esito.errori) console.error(errore)
    if (esito.valido) console.log('Commit valido.')
    process.exit(esito.valido ? 0 : 1)
  }

  if (sotto === 'branch') {
    const esito = controllaBranch(cwd)
    for (const errore of esito.errori) console.error(errore)
    if (esito.valido) console.log(`Branch valido: ${esito.branch}`)
    process.exit(esito.valido ? 0 : 1)
  }

  if (sotto === 'secrets') {
    const esito = controllaSegretiStaged(cwd)
    for (const problema of esito.problemi) console.error(problema)
    if (esito.valido) console.log('Nessun segreto rilevato nello stage.')
    process.exit(esito.valido ? 0 : 1)
  }

  let valido = true
  const branch = controllaBranch(cwd)
  if (!branch.valido) {
    valido = false
    for (const errore of branch.errori) console.error(`Branch: ${errore}`)
  } else {
    console.log(`Branch valido: ${branch.branch}`)
  }
  const secrets = controllaSegretiStaged(cwd)
  if (!secrets.valido) {
    valido = false
    for (const problema of secrets.problemi) console.error(`Segreti: ${problema}`)
  } else {
    console.log('Nessun segreto rilevato nello stage.')
  }
  const messaggio = valoreOpzione(argomenti, '--message')
  if (messaggio !== undefined) {
    const commit = validaCommit(messaggio)
    if (!commit.valido) {
      valido = false
      for (const errore of commit.errori) console.error(`Commit: ${errore}`)
    } else {
      console.log('Commit valido.')
    }
  }
  process.exit(valido ? 0 : 1)
}

const argomenti = process.argv.slice(2)
if (argomenti.includes('-h') || argomenti.includes('--help')) {
  mostraAiuto()
  process.exit(0)
}
if (argomenti.includes('-v') || argomenti.includes('--version')) {
  console.log(versione)
  process.exit(0)
}

const comando = argomenti[0] && !argomenti[0].startsWith('-') ? argomenti[0] : 'install'
if (!['install', 'update', 'check', 'context', 'doctor'].includes(comando)) {
  console.error(`Comando non riconosciuto: ${comando}`)
  mostraAiuto()
  process.exit(1)
}

try {
  if (comando === 'check') {
    eseguiCheck(argomenti)
  }
  if (comando === 'context') {
    const contesto = leggeContesto(process.cwd(), { aggiorna: argomenti.includes('--refresh') })
    console.log(JSON.stringify(contesto, null, 2))
    process.exit(0)
  }
  if (comando === 'doctor') {
    const cartellaOpencode = valoreOpzione(argomenti, '--opencode-dir') || cartellaConfigOpencode()
    const esito = dottore({ cartellaOpencode })
    for (const problema of esito.problemi) console.error(problema)
    console.log(`Doctor: ${esito.valido ? 'installazione valida' : 'problemi rilevati'} (${esito.controllati} controlli)`)
    process.exit(esito.valido ? 0 : 1)
  }
} catch (errore) {
  console.error(`Errore ${comando}: ${errore.message}`)
  process.exit(1)
}

const target = valoreOpzione(argomenti, '--target') || 'all'
if (!['all', 'opencode', 'claude'].includes(target)) {
  console.error(`Target non valido: ${target}`)
  process.exit(1)
}

try {
  if (comando === 'update') {
    aggiorna(argomenti.slice(1))
  } else {
    if (target === 'all' || target === 'opencode') {
      installaOpencode(valoreOpzione(argomenti, '--opencode-dir') || cartellaConfigOpencode())
    }
    if (target === 'all' || target === 'claude') {
      installaClaude(valoreOpzione(argomenti, '--claude-source') || sorgenteClaudePredefinita)
    }
  }
} catch (errore) {
  console.error(`Errore ${comando}: ${errore.message}`)
  process.exit(1)
}

#!/usr/bin/env node
// Installer da riga di comando per il plugin globale Team Workflow su Claude CLI e OpenCode CLI.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const origineOpencode = join(radice, 'adapters', 'opencode')
const inizioBlocco = '<!-- team-workflow:begin -->'
const fineBlocco = '<!-- team-workflow:end -->'
const sorgenteClaudePredefinita = 'frqnkcommerciale-ops/team-workflow'

/** Mostra l'aiuto della riga di comando. */
function mostraAiuto() {
  console.log(`Team Workflow

Uso:
  npx github:frqnkcommerciale-ops/team-workflow install
  npx team-workflow install

Opzioni:
  --target <all|opencode|claude>  CLI da installare (predefinito: all)
  --opencode-dir <cartella>       Cartella configurazione OpenCode (predefinita: ~/.config/opencode)
  --claude-source <repo>          Sorgente marketplace Claude (predefinita: ${sorgenteClaudePredefinita})
  -h, --help                      Mostra questo aiuto
`)
}

/** Percorso globale di configurazione OpenCode, rispettando XDG_CONFIG_HOME. */
function cartellaConfigOpencode() {
  const base = process.env.XDG_CONFIG_HOME || join(homedir(), '.config')
  return join(base, 'opencode')
}

/** Rimuove il vecchio blocco linee guida inserito da versioni precedenti in AGENTS.md. */
function rimuoviBloccoAgents(cartellaConfig) {
  const fileAgents = join(cartellaConfig, 'AGENTS.md')
  if (!existsSync(fileAgents)) return false
  const testo = readFileSync(fileAgents, 'utf8')
  const inizio = testo.indexOf(inizioBlocco)
  const fine = testo.indexOf(fineBlocco)
  if (inizio === -1 || fine === -1 || fine < inizio) return false
  const nuovo = (testo.slice(0, inizio) + testo.slice(fine + fineBlocco.length)).replace(/\n{3,}/g, '\n\n').trimEnd() + '\n'
  writeFileSync(fileAgents, nuovo, 'utf8')
  return true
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

  const vecchiaSkill = join(cartellaSkill, 'company-workflow')
  if (existsSync(vecchiaSkill)) rmSync(vecchiaSkill, { recursive: true, force: true })

  const bloccoRimosso = rimuoviBloccoAgents(cartellaConfig)
  console.log(`OpenCode: plugin, skill, comandi e agenti installati in ${cartellaConfig}`)
  if (bloccoRimosso) console.log('OpenCode: rimosso il vecchio blocco linee guida da AGENTS.md')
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

/** Legge una opzione con valore dalla riga di comando. */
function valoreOpzione(argomenti, nome) {
  const indice = argomenti.indexOf(nome)
  if (indice === -1) return undefined
  const valore = argomenti[indice + 1]
  if (!valore || valore.startsWith('--')) throw new Error(`Valore mancante per ${nome}`)
  return valore
}

const argomenti = process.argv.slice(2)
if (argomenti.includes('-h') || argomenti.includes('--help')) {
  mostraAiuto()
  process.exit(0)
}

const comando = argomenti[0] && !argomenti[0].startsWith('-') ? argomenti[0] : 'install'
if (!['install', 'update'].includes(comando)) {
  console.error(`Comando non riconosciuto: ${comando}`)
  mostraAiuto()
  process.exit(1)
}

const target = valoreOpzione(argomenti, '--target') || 'all'
if (!['all', 'opencode', 'claude'].includes(target)) {
  console.error(`Target non valido: ${target}`)
  process.exit(1)
}

try {
  if (target === 'all' || target === 'opencode') {
    installaOpencode(valoreOpzione(argomenti, '--opencode-dir') || cartellaConfigOpencode())
  }
  if (target === 'all' || target === 'claude') {
    installaClaude(valoreOpzione(argomenti, '--claude-source') || sorgenteClaudePredefinita)
  }
} catch (errore) {
  console.error(`Errore installazione: ${errore.message}`)
  process.exit(1)
}

// Test della riga di comando npx: aiuto, manifest pacchetto e installazione OpenCode in cartella temporanea.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

test('la guida mostra il comando npx e le opzioni di installazione', () => {
  const uscita = execFileSync(process.execPath, ['bin/team-workflow.mjs', '--help'], {
    cwd: radice,
    encoding: 'utf8',
  })
  assert.match(uscita, /npx team-workflow install/)
  assert.match(uscita, /npx github:frqnkcommerciale-ops\/team-workflow install/)
  assert.match(uscita, /--target <all\|opencode\|claude>/)
  assert.match(uscita, /--opencode-dir/)
  assert.match(uscita, /npx team-workflow update/)
  assert.match(uscita, /--version/)
})

test('--version mostra la versione del pacchetto', () => {
  const pacchetto = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8'))
  for (const opzione of ['--version', '-v']) {
    const uscita = execFileSync(process.execPath, ['bin/team-workflow.mjs', opzione], {
      cwd: radice,
      encoding: 'utf8',
    })
    assert.equal(uscita.trim(), pacchetto.version)
  }
})

/** Crea un eseguibile npx finto per verificare gli argomenti inoltrati da update. */
function creaFintoNpx(cartella, esito) {
  const registro = join(cartella, 'npx.log')
  if (process.platform === 'win32') {
    const file = join(cartella, 'npx.cmd')
    writeFileSync(file, `@echo off\r\n> "${registro}" echo %*\r\nexit /b ${esito}\r\n`)
    return registro
  }
  const file = join(cartella, 'npx')
  writeFileSync(file, `#!/bin/sh\nprintf '%s\\n' "$@" > "${registro}"\nexit ${esito}\n`)
  chmodSync(file, 0o755)
  return registro
}

/** Esegue la CLI con un PATH che risolve il finto npx. */
function eseguiConFintoNpx(cartella, argomenti) {
  const chiavePath = Object.keys(process.env).find((chiave) => chiave.toLowerCase() === 'path') || 'PATH'
  return execFileSync(process.execPath, ['bin/team-workflow.mjs', ...argomenti], {
    cwd: radice,
    encoding: 'utf8',
    env: {
      ...process.env,
      [chiavePath]: `${cartella}${delimiter}${process.env[chiavePath] || ''}`,
    },
  })
}

test('update richiama l\'ultima versione npm e inoltra le opzioni di installazione', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-update-'))
  try {
    const registro = creaFintoNpx(cartella, 0)
    const configurazione = join(cartella, 'config con spazi')
    const uscita = eseguiConFintoNpx(cartella, [
      'update',
      '--target',
      'opencode',
      '--opencode-dir',
      configurazione,
    ])
    assert.match(uscita, /Aggiornamento completato\./)
    const argomenti = readFileSync(registro, 'utf8')
    assert.match(argomenti, /--yes/)
    assert.match(argomenti, /team-workflow@latest/)
    assert.match(argomenti, /install/)
    assert.match(argomenti, /--target/)
    assert.match(argomenti, /opencode/)
    assert.match(argomenti, /--opencode-dir/)
    assert.match(argomenti, /config con spazi/)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('update propaga l\'errore se l\'aggiornamento npm fallisce', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-update-errore-'))
  try {
    creaFintoNpx(cartella, 1)
    assert.throws(
      () => eseguiConFintoNpx(cartella, ['update', '--target', 'opencode']),
      (errore) => errore.status === 1 && /Aggiornamento tramite npm non riuscito/.test(errore.stderr),
    )
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('installazione OpenCode crea plugin, skill, comandi e agenti senza toccare file estranei', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-cli-'))
  try {
    mkdirSync(join(cartella, 'skills', 'altra-skill'), { recursive: true })
    writeFileSync(join(cartella, 'skills', 'altra-skill', 'SKILL.md'), '# Altra skill\n')
    writeFileSync(join(cartella, 'AGENTS.md'), '# Regole\n\n## Altro\n')

    execFileSync(
      process.execPath,
      ['bin/team-workflow.mjs', 'install', '--target', 'opencode', '--opencode-dir', cartella],
      { cwd: radice, encoding: 'utf8' },
    )

    assert.ok(existsSync(join(cartella, 'plugins', 'team-workflow', 'index.js')))
    assert.ok(existsSync(join(cartella, 'plugins', 'team-workflow', 'package.json')))
    assert.ok(existsSync(join(cartella, 'plugins', 'team-workflow', 'rules', 'GUIDELINES.md')))
    assert.ok(existsSync(join(cartella, 'skills', 'team-workflow', 'SKILL.md')))
    assert.ok(existsSync(join(cartella, 'skills', 'team-debug', 'SKILL.md')))
    assert.ok(existsSync(join(cartella, 'commands', 'team-plan.md')))
    assert.ok(existsSync(join(cartella, 'agents', 'team-reviewer.md')))
    assert.ok(existsSync(join(cartella, 'skills', 'altra-skill', 'SKILL.md')))

    const agents = readFileSync(join(cartella, 'AGENTS.md'), 'utf8')
    assert.equal(agents, '# Regole\n\n## Altro\n')
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('package.json espone bin, files e script per npx', () => {
  const pacchetto = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8'))
  assert.equal(pacchetto.name, 'team-workflow')
  assert.equal(pacchetto.bin['team-workflow'], 'bin/team-workflow.mjs')
  assert.ok(pacchetto.files.includes('adapters/'))
  assert.ok(pacchetto.files.includes('bin/'))
  assert.match(pacchetto.scripts.test, /node --test/)
})

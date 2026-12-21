// Test della protezione deterministica di commit e push negli hook Claude CLI e OpenCode CLI.
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import {
  controllaComandoGit,
  controllaSegretiStaged,
  trovaSegreti,
} from '../core/lib/team-workflow.mjs'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Crea un repository Git temporaneo sul branch indicato. */
function creaRepository(branch = 'feat/prova') {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-protezione-'))
  const esegui = (...argomenti) =>
    execFileSync('git', argomenti, { cwd: cartella, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
  esegui('init', '-b', branch)
  esegui('config', 'user.email', 'prova@example.invalid')
  esegui('config', 'user.name', 'Prova')
  writeFileSync(join(cartella, 'README.md'), '# Prova\n')
  esegui('add', 'README.md')
  esegui('commit', '-m', 'docs(readme): aggiunto file di prova')
  return { cartella, esegui }
}

test('controllo segreti: chiavi quotate, codice comune e nessun contenuto nei messaggi', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-segreti-'))
  try {
    const esegui = (...argomenti) =>
      execFileSync('git', argomenti, { cwd: cartella, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
    esegui('init', '-b', 'feat/segreti')
    esegui('config', 'user.email', 'prova@example.invalid')
    esegui('config', 'user.name', 'Prova')
    const chiaveToken = ['to', 'ken'].join('')
    const segnaposto = ['$', '{TOKEN}'].join('')
    writeFileSync(
      join(cartella, 'config.json'),
      `{\n  ${JSON.stringify('password')}: ${JSON.stringify(['valore', 'molto', 'riservato'].join('-'))},\n  ${JSON.stringify(chiaveToken)}: ${JSON.stringify(segnaposto)}\n}\n`,
    )
    esegui('add', 'config.json')
    const esito = controllaSegretiStaged(cartella)
    assert.equal(esito.valido, false)
    const testoProblemi = esito.problemi.join('\n')
    assert.match(testoProblemi, /assegnazione-segreta/)
    assert.ok(!testoProblemi.includes(['valore', 'molto', 'riservato'].join('-')), 'Il segreto non deve comparire nei messaggi')
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
  assert.deepEqual(trovaSegreti("const token = getToken()"), [])
  assert.deepEqual(trovaSegreti("if (password === '') {}"), [])
})

test('controllaComandoGit valida commit, branch, segreti e push diretto', () => {
  const { cartella, esegui } = creaRepository()
  try {
    assert.equal(controllaComandoGit({ comando: 'git status', cwd: cartella }).valido, true)
    assert.equal(
      controllaComandoGit({ comando: 'git commit -m "docs(readme): aggiornata descrizione"', cwd: cartella }).valido,
      true,
    )
    const messaggioErrato = controllaComandoGit({ comando: 'git commit -m "aggiornamento"', cwd: cartella })
    assert.equal(messaggioErrato.valido, false)
    assert.match(messaggioErrato.errori.join(' '), /Commit:/)

    const pushPrincipale = controllaComandoGit({ comando: 'git push origin main', cwd: cartella })
    assert.equal(pushPrincipale.valido, false)
    assert.match(pushPrincipale.errori.join(' '), /Push diretto su main\/master/)

    writeFileSync(join(cartella, '.env'), `${['TOKEN', 'example'].join('=')}\n`)
    esegui('add', '.env')
    const segreto = controllaComandoGit({ comando: 'git commit -m "chore(env): aggiunto file"', cwd: cartella })
    assert.equal(segreto.valido, false)
    assert.match(segreto.errori.join(' '), /Segreti:.*\.env/)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('controllaComandoGit riconosce refspec, opzioni raggruppate e falsi positivi testuali', () => {
  const { cartella } = creaRepository('feat/refspec')
  try {
    for (const refspec of ['main', '+main', ':main', 'refs/heads/main', 'HEAD:refs/heads/master']) {
      const esito = controllaComandoGit({ comando: `git push origin ${refspec}`, cwd: cartella })
      assert.equal(esito.valido, false, `refspec ${refspec} deve essere bloccato`)
      assert.match(esito.errori.join(' '), /Push diretto/)
    }
    assert.equal(controllaComandoGit({ comando: 'git push origin main-feature', cwd: cartella }).valido, true)
    assert.equal(controllaComandoGit({ comando: 'git commit -am "aggiornamento"', cwd: cartella }).valido, false)
    assert.equal(
      controllaComandoGit({ comando: 'git commit -am "docs(readme): aggiornata descrizione"', cwd: cartella }).valido,
      true,
    )
    assert.equal(
      controllaComandoGit({ comando: 'git commit -m"docs(readme): aggiornata descrizione"', cwd: cartella }).valido,
      true,
    )
    assert.equal(controllaComandoGit({ comando: 'git log --grep commit', cwd: cartella }).valido, true)
    assert.equal(controllaComandoGit({ comando: 'echo "git commit"', cwd: cartella }).valido, true)
    assert.equal(
      controllaComandoGit({ comando: 'git checkout -b fix/commit-message', cwd: cartella }).valido,
      true,
    )
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('controllaComandoGit ignora comandi Git fuori da un repository', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-fuori-'))
  try {
    const esito = controllaComandoGit({ comando: 'git commit -m "qualsiasi"', cwd: cartella })
    assert.equal(esito.valido, true)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('il plugin OpenCode blocca commit non conformi solo con Team Workflow attivo', async () => {
  const { cartella } = creaRepository()
  try {
    const modulo = await import(`../adapters/opencode/plugin/team-workflow/index.js?protezione=${Date.now()}`)
    let callbackHook = null
    let attiva = false
    const ctx = {
      tool: {
        hook: async (nome, callback) => {
          assert.equal(nome, 'execute.before')
          callbackHook = callback
        },
      },
      command: {
        transform: async (callback) => callback({ add: () => {} }),
      },
      session: {
        instructions: {
          entry: {
            list: async () => (attiva ? [{ key: 'team-workflow' }] : []),
            put: async () => {},
            remove: async () => {},
          },
        },
        synthetic: async () => {},
      },
    }
    await modulo.default.setup(ctx)
    assert.ok(callbackHook, 'Hook execute.before non registrato')

    const evento = (command) => ({
      sessionID: 'sessione-protezione-test',
      input: { command, workdir: cartella },
    })

    assert.doesNotThrow(() => callbackHook(evento('git commit -m "aggiornamento"')))
    attiva = true
    await assert.rejects(
      async () => callbackHook(evento('git commit -m "aggiornamento"')),
      /Team Workflow: Commit:/,
    )
    await assert.doesNotReject(async () =>
      callbackHook(evento('git commit -m "docs(readme): aggiornata descrizione"')),
    )
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('l\'hook Claude PreToolUse nega commit non conformi quando la sessione è attiva', () => {
  const { cartella } = creaRepository()
  const sessione = `protezione-${Date.now()}`
  try {
    const attivazione = spawnSync(
      process.execPath,
      ['adapters/claude/hooks/user-prompt-expansion.mjs'],
      {
        cwd: radice,
        input: JSON.stringify({ session_id: sessione, command_name: 'team-workflow:team-toggle' }),
        encoding: 'utf8',
      },
    )
    assert.equal(attivazione.status, 0)

    const negato = spawnSync(process.execPath, ['adapters/claude/hooks/pre-tool-use.mjs'], {
      cwd: radice,
      input: JSON.stringify({
        session_id: sessione,
        tool_name: 'Bash',
        tool_input: { command: 'git commit -m "aggiornamento"' },
        cwd: cartella,
      }),
      encoding: 'utf8',
    })
    assert.equal(negato.status, 0)
    const risposta = JSON.parse(negato.stdout)
    assert.equal(risposta.hookSpecificOutput.permissionDecision, 'deny')

    const consentito = spawnSync(process.execPath, ['adapters/claude/hooks/pre-tool-use.mjs'], {
      cwd: radice,
      input: JSON.stringify({
        session_id: sessione,
        tool_name: 'Bash',
        tool_input: { command: 'git commit -m "docs(readme): aggiornata descrizione"' },
        cwd: cartella,
      }),
      encoding: 'utf8',
    })
    assert.equal(consentito.status, 0)
    assert.deepEqual(JSON.parse(consentito.stdout), {})

    const inattiva = spawnSync(process.execPath, ['adapters/claude/hooks/pre-tool-use.mjs'], {
      cwd: radice,
      input: JSON.stringify({
        session_id: `${sessione}-inattiva`,
        tool_name: 'Bash',
        tool_input: { command: 'git commit -m "aggiornamento"' },
        cwd: cartella,
      }),
      encoding: 'utf8',
    })
    assert.equal(inattiva.status, 0)
    assert.deepEqual(JSON.parse(inattiva.stdout), {})
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

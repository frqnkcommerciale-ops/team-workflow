// Test degli adattatori Claude CLI e OpenCode CLI: allineamento al nucleo, manifest, hook, plugin, comandi e installer.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Lettura di un file del repository come testo UTF-8. */
function leggi(percorsoRelativo) {
  return readFileSync(join(radice, percorsoRelativo), 'utf8')
}

test('gli adattatori sono allineati al nucleo condiviso', () => {
  const esito = execFileSync(process.execPath, ['scripts/sincronizza-adattatori.mjs', '--check'], {
    cwd: radice,
    encoding: 'utf8',
  })
  assert.match(esito, /allineati al nucleo/)
})

test('il manifest plugin Claude e il marketplace sono validi e coerenti', () => {
  const plugin = JSON.parse(leggi('adapters/claude/.claude-plugin/plugin.json'))
  const pacchetto = JSON.parse(leggi('package.json'))
  assert.equal(plugin.name, 'team-workflow')
  assert.equal(plugin.version, pacchetto.version)
  assert.ok(plugin.description.length > 10)

  const marketplace = JSON.parse(leggi('.claude-plugin/marketplace.json'))
  assert.equal(marketplace.name, 'team-workflow')
  const voce = marketplace.plugins.find((p) => p.name === 'team-workflow')
  assert.ok(voce, 'Plugin team-workflow mancante nel marketplace')
  assert.equal(voce.source, './adapters/claude')
  assert.ok(existsSync(join(radice, voce.source, '.claude-plugin/plugin.json')))
})

test('gli hook Claude partono spenti e /team-toggle attiva e disattiva la sessione', () => {
  const hooks = JSON.parse(leggi('adapters/claude/hooks/hooks.json'))
  assert.ok(hooks.hooks.SessionStart.length > 0)
  assert.ok(hooks.hooks.UserPromptExpansion.length > 0)
  assert.ok(hooks.hooks.UserPromptSubmit.length > 0)
  assert.match(hooks.hooks.SessionStart[0].hooks[0].command, /session-start\.mjs/)
  assert.match(hooks.hooks.UserPromptExpansion[0].hooks[0].command, /user-prompt-expansion\.mjs/)
  assert.match(hooks.hooks.UserPromptSubmit[0].hooks[0].command, /user-prompt-submit\.mjs/)

  const sessionId = `test-toggle-${Date.now()}`
  const eseguiHook = (file, ingresso) =>
    JSON.parse(
      execFileSync(process.execPath, [`adapters/claude/hooks/${file}`], {
        cwd: radice,
        encoding: 'utf8',
        input: JSON.stringify(ingresso),
      }),
    )

  try {
    assert.deepEqual(eseguiHook('session-start.mjs', { session_id: sessionId }), {})
    assert.deepEqual(eseguiHook('user-prompt-submit.mjs', { session_id: sessionId }), {})

    const acceso = eseguiHook('user-prompt-expansion.mjs', {
      session_id: sessionId,
      command_name: 'team-workflow:team-toggle',
    })
    assert.equal(acceso.decision, 'block')
    assert.match(acceso.reason, /ON/)

    const contesto = eseguiHook('user-prompt-submit.mjs', { session_id: sessionId })
    assert.equal(contesto.hookSpecificOutput.hookEventName, 'UserPromptSubmit')
    assert.match(contesto.hookSpecificOutput.additionalContext, /Linee guida globali/)
    assert.match(contesto.hookSpecificOutput.additionalContext, /Convenzione commit/)

    const spento = eseguiHook('user-prompt-expansion.mjs', {
      session_id: sessionId,
      command_name: 'team-workflow:team-toggle',
    })
    assert.match(spento.reason, /OFF/)
    assert.deepEqual(eseguiHook('user-prompt-submit.mjs', { session_id: sessionId }), {})
  } finally {
    rmSync(join(tmpdir(), 'team-workflow', `${sessionId}.json`), { force: true })
  }
})

test('gli adattatori espongono skill, comandi e agenti con il formato giusto', () => {
  for (const target of ['claude', 'opencode']) {
    for (const skill of ['team-workflow', 'team-debug']) {
      assert.ok(existsSync(join(radice, `adapters/${target}/skills/${skill}/SKILL.md`)))
    }
    for (const comando of ['team-plan', 'team-prd', 'team-debug', 'team-review', 'team-pr']) {
      const file = `adapters/${target}/commands/${comando}.md`
      assert.ok(existsSync(join(radice, file)), `Comando mancante: ${file}`)
      assert.match(leggi(file), /^---\r?\ndescription:/)
    }
    if (target === 'claude') {
      assert.ok(existsSync(join(radice, 'adapters/claude/commands/team-toggle.md')))
    } else {
      assert.ok(!existsSync(join(radice, 'adapters/opencode/commands/team-toggle.md')))
    }
    for (const agente of ['team-reviewer', 'team-verifier']) {
      const file = `adapters/${target}/agents/${agente}.md`
      assert.ok(existsSync(join(radice, file)), `Agente mancante: ${file}`)
      const contenuto = leggi(file)
      assert.match(contenuto, new RegExp(`^---\\r?\\nname: ${agente}\\r?\\ndescription:`))
      if (target === 'opencode') assert.match(contenuto, /mode: subagent/)
      else assert.ok(!contenuto.includes('mode: subagent'))
    }
  }
})

test('il plugin OpenCode è un pacchetto reale e /team-toggle gestisce le istruzioni della sessione', async () => {
  const pacchetto = JSON.parse(leggi('adapters/opencode/plugin/team-workflow/package.json'))
  assert.equal(pacchetto.name, 'team-workflow')
  assert.equal(pacchetto.type, 'module')
  const modulo = await import(`../adapters/opencode/plugin/team-workflow/index.js?test=${Date.now()}`)
  assert.equal(modulo.default.id, 'team-workflow')
  assert.equal(typeof modulo.default.setup, 'function')

  const voci = new Map()
  const sintetici = []
  const comandi = []
  const ctx = {
    command: {
      transform: async (callback) => {
        callback({ add: (definizione) => comandi.push(definizione) })
      },
    },
    session: {
      instructions: {
        entry: {
          list: async ({ sessionID }) =>
            [...voci.keys()]
              .filter((chiave) => chiave.startsWith(`${sessionID}:`))
              .map((chiave) => ({ key: chiave.slice(sessionID.length + 1) })),
          put: async ({ sessionID, key, value }) => {
            voci.set(`${sessionID}:${key}`, value)
          },
          remove: async ({ sessionID, key }) => {
            voci.delete(`${sessionID}:${key}`)
          },
        },
      },
      synthetic: async ({ sessionID, text, description }) => {
        sintetici.push({ sessionID, text, description })
      },
    },
  }

  await modulo.default.setup(ctx)
  const definizione = comandi.find((voce) => voce.name === 'team-toggle')
  assert.ok(definizione, 'Comando /team-toggle non registrato')

  await definizione.execute({ sessionID: 'sessione-1' })
  assert.ok(voci.has('sessione-1:team-workflow'))
  assert.equal(sintetici.at(-1).text, 'Team Workflow: ON')
  assert.equal(sintetici.at(-1).description, 'Team Workflow: ON')

  await definizione.execute({ sessionID: 'sessione-1' })
  assert.ok(!voci.has('sessione-1:team-workflow'))
  assert.equal(sintetici.at(-1).text, 'Team Workflow: OFF')
  assert.equal(sintetici.at(-1).description, 'Team Workflow: OFF')

  // Due invocazioni concorrenti sulla stessa sessione devono produrre un solo toggle.
  await Promise.all([
    definizione.execute({ sessionID: 'sessione-2' }),
    definizione.execute({ sessionID: 'sessione-2' }),
  ])
  assert.ok(voci.has('sessione-2:team-workflow'))
  assert.equal(
    sintetici.filter((voce) => voce.sessionID === 'sessione-2').length,
    1,
    'Il toggle concorrente deve essere eseguito una sola volta',
  )

  assert.ok(existsSync(join(radice, 'adapters/opencode/plugin/team-workflow/rules/GUIDELINES.md')))
})

test('gli installer esistono e gestiscono i percorsi globali', () => {
  assert.match(leggi('scripts/installa-claude.ps1'), /team-workflow@team-workflow/)
  const opencode = leggi('scripts/installa-opencode.ps1')
  assert.match(opencode, /\.config\\opencode/)
  assert.match(opencode, /'plugins'\) 'team-workflow'/)
})

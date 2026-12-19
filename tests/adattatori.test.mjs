// Test degli adattatori Claude CLI e OpenCode CLI: allineamento al nucleo, manifest, hook, plugin, comandi e installer.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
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
  assert.equal(plugin.name, 'team-workflow')
  assert.equal(plugin.version, '0.1.0')
  assert.ok(plugin.description.length > 10)

  const marketplace = JSON.parse(leggi('.claude-plugin/marketplace.json'))
  assert.equal(marketplace.name, 'team-workflow')
  const voce = marketplace.plugins.find((p) => p.name === 'team-workflow')
  assert.ok(voce, 'Plugin team-workflow mancante nel marketplace')
  assert.equal(voce.source, './adapters/claude')
  assert.ok(existsSync(join(radice, voce.source, '.claude-plugin/plugin.json')))
})

test('l hook SessionStart di Claude inietta le linee guida globali', () => {
  const hooks = JSON.parse(leggi('adapters/claude/hooks/hooks.json'))
  assert.ok(hooks.hooks.SessionStart.length > 0)
  const comando = hooks.hooks.SessionStart[0].hooks[0].command
  assert.match(comando, /session-start\.mjs/)

  const uscita = execFileSync(process.execPath, ['adapters/claude/hooks/session-start.mjs'], {
    cwd: radice,
    encoding: 'utf8',
  })
  const corpo = JSON.parse(uscita)
  assert.equal(corpo.hookSpecificOutput.hookEventName, 'SessionStart')
  assert.match(corpo.hookSpecificOutput.additionalContext, /Linee guida globali/)
  assert.match(corpo.hookSpecificOutput.additionalContext, /Convenzione commit/)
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

test('il plugin OpenCode è un pacchetto reale con id e hook contesto', async () => {
  const pacchetto = JSON.parse(leggi('adapters/opencode/plugin/team-workflow/package.json'))
  assert.equal(pacchetto.name, 'team-workflow')
  assert.equal(pacchetto.type, 'module')
  const modulo = await import(`../adapters/opencode/plugin/team-workflow/index.js?test=${Date.now()}`)
  assert.equal(modulo.default.id, 'team-workflow')
  assert.equal(typeof modulo.default.setup, 'function')
  const sorgente = leggi('adapters/opencode/plugin/team-workflow/index.js')
  assert.match(sorgente, /session\.hook\('context'/)
  assert.match(sorgente, /GUIDELINES\.md/)
  assert.ok(existsSync(join(radice, 'adapters/opencode/plugin/team-workflow/rules/GUIDELINES.md')))
})

test('gli installer esistono e gestiscono i percorsi globali', () => {
  assert.match(leggi('scripts/installa-claude.ps1'), /team-workflow@team-workflow/)
  const opencode = leggi('scripts/installa-opencode.ps1')
  assert.match(opencode, /\.config\\opencode/)
  assert.match(opencode, /'plugins'\) 'team-workflow'/)
  assert.match(opencode, /team-workflow:begin/)
  assert.match(opencode, /team-workflow:end/)
})

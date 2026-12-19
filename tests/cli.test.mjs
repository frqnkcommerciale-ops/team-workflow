// Test della riga di comando npx: aiuto, manifest pacchetto e installazione OpenCode in cartella temporanea.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

test('la guida mostra il comando npx e le opzioni di installazione', () => {
  const uscita = execFileSync(process.execPath, ['bin/team-workflow.mjs', '--help'], {
    cwd: radice,
    encoding: 'utf8',
  })
  assert.match(uscita, /npx github:frqnkcommerciale-ops\/team-workflow install/)
  assert.match(uscita, /--target <all\|opencode\|claude>/)
  assert.match(uscita, /--opencode-dir/)
})

test('installazione OpenCode crea plugin, skill, comandi, agenti e pulisce la vecchia configurazione', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-cli-'))
  try {
    mkdirSync(join(cartella, 'skills', 'company-workflow'), { recursive: true })
    writeFileSync(
      join(cartella, 'AGENTS.md'),
      '# Regole\n\n<!-- team-workflow:begin -->\nvecchio blocco\n<!-- team-workflow:end -->\n\n## Altro\n',
    )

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
    assert.ok(!existsSync(join(cartella, 'skills', 'company-workflow')))

    const agents = readFileSync(join(cartella, 'AGENTS.md'), 'utf8')
    assert.ok(!agents.includes('team-workflow:begin'))
    assert.ok(agents.includes('# Regole'))
    assert.ok(agents.includes('## Altro'))
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('package.json espone bin, files e script per npx', () => {
  const pacchetto = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8'))
  assert.equal(pacchetto.name, 'team-workflow')
  assert.equal(pacchetto.bin['team-workflow'], './bin/team-workflow.mjs')
  assert.ok(pacchetto.files.includes('adapters/'))
  assert.ok(pacchetto.files.includes('bin/'))
  assert.match(pacchetto.scripts.test, /node --test/)
})

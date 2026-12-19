// Test della configurazione di rilascio: metadati npm, licenza, workflow e documentazione.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = dirname(dirname(fileURLToPath(import.meta.url)))

/** Legge un file del repository come testo normalizzato a LF. */
function leggi(percorsoRelativo) {
  return readFileSync(join(radice, percorsoRelativo), 'utf8').replaceAll('\r\n', '\n')
}

test('package.json è pronto per la pubblicazione pubblica su npm', () => {
  const pacchetto = JSON.parse(leggi('package.json'))
  assert.match(pacchetto.version, /^\d+\.\d+\.\d+$/)
  assert.equal(pacchetto.license, 'MIT')
  assert.equal(pacchetto.publishConfig.access, 'public')
  assert.equal(pacchetto.repository.url, 'git+https://github.com/frqnkcommerciale-ops/team-workflow.git')
  assert.match(pacchetto.scripts.prepublishOnly, /npm test/)
  assert.match(pacchetto.scripts.prepublishOnly, /sync -- --check/)
  assert.ok(pacchetto.files.includes('LICENSE'))
})

test('la licenza MIT è presente e le versioni degli adattatori coincidono con il pacchetto', () => {
  const pacchetto = JSON.parse(leggi('package.json'))
  assert.match(leggi('LICENSE'), /^MIT License\n/)
  assert.equal(JSON.parse(leggi('adapters/claude/.claude-plugin/plugin.json')).version, pacchetto.version)
  assert.equal(JSON.parse(leggi('adapters/opencode/plugin/team-workflow/package.json')).version, pacchetto.version)
})

test('il workflow GitHub Actions pubblica su npm alla release con provenance', () => {
  const workflow = leggi('.github/workflows/pubblica-npm.yml')
  assert.match(workflow, /release:\s*\n\s*types: \[published\]/)
  assert.match(workflow, /id-token: write/)
  assert.match(workflow, /registry-url: https:\/\/registry\.npmjs\.org/)
  assert.match(workflow, /npm publish --provenance --access public --ignore-scripts/)
  assert.match(workflow, /secrets\.NPM_TOKEN/)
})

test('lo script di rilascio controlla versione, branch e allineamento con origin', () => {
  const script = leggi('scripts/rilascia.ps1')
  assert.match(script, /package\.json/)
  assert.match(script, /origin\/main/)
  assert.match(script, /gh release create/)
  assert.match(script, /Pubblica su npm/)
})

test('documentazione e changelog descrivono il rilascio 0.1.0 e il deploy npm', () => {
  const rilascio = leggi('docs/release.md')
  assert.match(rilascio, /NPM_TOKEN/)
  assert.match(rilascio, /GitHub Actions/)
  assert.match(rilascio, /npm view team-workflow version/)

  const readme = leggi('README.md')
  assert.match(readme, /npx team-workflow install/)
  assert.match(readme, /npx github:frqnkcommerciale-ops\/team-workflow install/)
  assert.match(readme, /MIT/)
  assert.match(readme, /team-workflow:team-toggle/)

  const versione = JSON.parse(leggi('package.json')).version.replaceAll('.', '\\.')
  assert.match(leggi('CHANGELOG.md'), new RegExp(`## \\[${versione}\\] - \\d{4}-\\d{2}-\\d{2}`))
})

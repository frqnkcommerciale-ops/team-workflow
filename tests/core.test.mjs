// Test del nucleo condiviso: verifica presenza, contenuti chiave e coerenza dei file.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Legge un file del repository come testo UTF-8. */
function leggi(percorsoRelativo) {
  return readFileSync(join(radice, percorsoRelativo), 'utf8')
}

/** Controlla che un file contenga tutte le espressioni indicate, ignorando maiuscole e minuscole. */
function contieneTutto(percorsoRelativo, espressioni) {
  const contenuto = leggi(percorsoRelativo).toLowerCase()
  for (const espressione of espressioni) {
    assert.ok(
      contenuto.includes(espressione.toLowerCase()),
      `${percorsoRelativo} deve contenere: ${espressione}`,
    )
  }
}

const fileObbligatori = [
  'README.md',
  'AGENTS.md',
  'CONTRIBUTING.md',
  'CHANGELOG.md',
  '.gitignore',
  '.github/PULL_REQUEST_TEMPLATE.md',
  'docs/commit-convention.md',
  'docs/release.md',
  'docs/piano-plugin.md',
  'docs/copertura-articolo.md',
  'scripts/rilascia.ps1',
  'core/README.md',
  'core/skills/team-workflow/SKILL.md',
  'core/skills/team-debug/SKILL.md',
  'core/rules/AGENTS.md',
  'core/rules/CONTRIBUTING.md',
  'core/rules/commit-convention.md',
  'core/templates/PRD.md',
  'core/templates/flusso-utente.md',
  'core/templates/verifica.md',
  'core/templates/decision-log.md',
  'core/templates/learning-log.md',
  'core/templates/PULL_REQUEST_TEMPLATE.md',
  'tests/core.test.mjs',
]

test('tutti i file del nucleo e del repository esistono', () => {
  for (const file of fileObbligatori) {
    assert.ok(existsSync(join(radice, file)), `File mancante: ${file}`)
  }
})

test('le skill hanno frontmatter e nome corretto', () => {
  const workflow = leggi('core/skills/team-workflow/SKILL.md')
  assert.match(workflow, /^---\nname: team-workflow\ndescription:/)
  const debug = leggi('core/skills/team-debug/SKILL.md')
  assert.match(debug, /^---\nname: team-debug\ndescription:/)
})

test('team-workflow copre prodotto, pianificazione, debug, verifica, revisione e PR', () => {
  contieneTutto('core/skills/team-workflow/SKILL.md', [
    'Validazione e prodotto',
    'PRD',
    'flusso utente',
    'slice',
    'Debug sistematico',
    'Verifica',
    'Revisione',
    'Commit e pull request',
    'Merge e chiusura',
    'Sicurezza e dati',
    'Controllo costi',
    'Nessuna affermazione di successo senza output',
  ])
})

test('team-debug descrive riproduzione, isolamento, regressione e limite tentativi', () => {
  contieneTutto('core/skills/team-debug/SKILL.md', [
    'Given-When-Then',
    'una sola anomalia',
    'un bug alla volta',
    'test di regressione',
    'Dopo **3 tentativi falliti**',
    'fallback',
  ])
})

test('le regole progetto includono stack, struttura, naming, design, divieti e sicurezza', () => {
  contieneTutto('core/rules/AGENTS.md', [
    'Stack e versioni',
    'Struttura cartelle',
    'Naming convention',
    'Design e stile UI',
    'Cosa NON fare',
    '.gitignore',
    'Backup',
    'migrazione',
    'Controllo costi',
    'dati personali',
  ])
})

test('i template prodotto e verifica contengono le sezioni richieste', () => {
  contieneTutto('core/templates/PRD.md', [
    'Problema e validazione',
    'Obiettivo e utenti',
    'Ambito',
    'Flusso utente',
    'Stack e dipendenze',
    'Criteri di accettazione',
  ])
  contieneTutto('core/templates/flusso-utente.md', [
    'Percorso principale',
    'Successo',
    'Errore',
    'Casi limite',
    'Passo successivo',
  ])
  contieneTutto('core/templates/verifica.md', [
    'Controlli automatici',
    'Flussi core',
    'Regressioni',
    'Sicurezza e dati',
    'Prova manuale',
  ])
})

test('i template decision e learning log sono presenti e strutturati', () => {
  contieneTutto('core/templates/decision-log.md', ['Decision Log', 'Alternative', 'Motivazione'])
  contieneTutto('core/templates/learning-log.md', ['Learning Log', 'Cosa abbiamo imparato', 'Come si evita'])
})

test('il template PR di root e quello del nucleo restano allineati', () => {
  const radicePr = leggi('.github/PULL_REQUEST_TEMPLATE.md').replaceAll('\r\n', '\n').trim()
  const nucleoPr = leggi('core/templates/PULL_REQUEST_TEMPLATE.md').replaceAll('\r\n', '\n').trim()
  assert.equal(radicePr, nucleoPr)
})

test('i file di root rimandano alle fonti canoniche del nucleo', () => {
  contieneTutto('AGENTS.md', ['core/rules/AGENTS.md'])
  contieneTutto('CONTRIBUTING.md', ['core/rules/CONTRIBUTING.md'])
  contieneTutto('docs/commit-convention.md', ['core/rules/commit-convention.md'])
})

test('il nucleo non contiene vecchi nomi del repository', () => {
  const percorsi = [
    'core/README.md',
    'core/skills/team-workflow/SKILL.md',
    'core/skills/team-debug/SKILL.md',
    'core/rules/AGENTS.md',
    'core/rules/CONTRIBUTING.md',
    'core/rules/commit-convention.md',
  ]
  for (const percorso of percorsi) {
    const contenuto = leggi(percorso).toLowerCase()
    assert.ok(!contenuto.includes('company-workflow'), `${percorso} contiene il vecchio nome company-workflow`)
    assert.ok(!contenuto.includes('company-playbook'), `${percorso} contiene il vecchio nome company-playbook`)
  }
})

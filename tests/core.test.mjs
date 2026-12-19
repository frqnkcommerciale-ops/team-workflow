// Test del nucleo condiviso: verifica presenza, contenuti chiave e assenza di configurazione per progetto.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Lettura di un file del repository come testo UTF-8. */
function leggi(percorsoRelativo) {
  return readFileSync(join(radice, percorsoRelativo), 'utf8')
}

/** Controllo che un file contenga tutte le espressioni indicate, ignorando maiuscole e minuscole. */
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
  'CHANGELOG.md',
  'package.json',
  '.gitignore',
  'LICENSE',
  '.github/PULL_REQUEST_TEMPLATE.md',
  '.github/workflows/pubblica-npm.yml',
  '.github/workflows/verifica.yml',
  'bin/team-workflow.mjs',
  'docs/release.md',
  'scripts/rilascia.ps1',
  'scripts/sincronizza-adattatori.mjs',
  'core/README.md',
  'core/skills/team-workflow/SKILL.md',
  'core/skills/team-debug/SKILL.md',
  'core/rules/GUIDELINES.md',
  'core/rules/commit-convention.md',
  'core/commands/team-plan.md',
  'core/commands/team-prd.md',
  'core/commands/team-debug.md',
  'core/commands/team-review.md',
  'core/commands/team-pr.md',
  'core/commands/team-toggle.md',
  'core/agents/team-reviewer.md',
  'core/agents/team-verifier.md',
  'core/templates/PRD.md',
  'core/templates/flusso-utente.md',
  'core/templates/verifica.md',
  'core/templates/decision-log.md',
  'core/templates/learning-log.md',
  'core/templates/PULL_REQUEST_TEMPLATE.md',
  'tests/core.test.mjs',
  'tests/adattatori.test.mjs',
  'tests/cli.test.mjs',
  'tests/rilascio.test.mjs',
]

test('tutti i file del nucleo e del repository esistono', () => {
  for (const file of fileObbligatori) {
    assert.ok(existsSync(join(radice, file)), `File mancante: ${file}`)
  }
})

test('non esistono file di configurazione da compilare per ogni progetto', () => {
  const vietati = [
    'core/rules/AGENTS.md',
    'core/rules/CONTRIBUTING.md',
    'core/templates/AGENTS.md',
    'core/templates/AGENTS.progetto.md',
    'CONTRIBUTING.md',
  ]
  for (const file of vietati) {
    assert.ok(!existsSync(join(radice, file)), `File di configurazione progetto non desiderato: ${file}`)
  }
})

test('le skill hanno frontmatter e nome corretto', () => {
  const workflow = leggi('core/skills/team-workflow/SKILL.md')
  assert.match(workflow, /^---\r?\nname: team-workflow\r?\ndescription:/)
  const debug = leggi('core/skills/team-debug/SKILL.md')
  assert.match(debug, /^---\r?\nname: team-debug\r?\ndescription:/)
})

test('team-workflow rileva il progetto in automatico senza configurazioni manuali', () => {
  contieneTutto('core/skills/team-workflow/SKILL.md', [
    'globale',
    'senza file di configurazione',
    'Rilevamento automatico del progetto',
    'Non chiedere all\'utente di compilare file di regole',
    'Non creare file di configurazione del workflow nel progetto',
    'Validazione e prodotto',
    'PRD',
    'slice',
    'Debug sistematico',
    'Verifica',
    'Revisione',
    'Commit e pull request',
    'Merge e chiusura',
    'Sicurezza e dati',
    'Controllo costi',
  ])
})

test('team-debug descrive riproduzione, isolamento, regressione e limite tentativi', () => {
  contieneTutto('core/skills/team-debug/SKILL.md', [
    'Given-When-Then',
    'un bug alla volta',
    'test di regressione',
    'Dopo **3 tentativi falliti**',
    'fallback',
  ])
})

test('le linee guida sono globali e non richiedono compilazione progetto', () => {
  contieneTutto('core/rules/GUIDELINES.md', [
    'Linee guida globali',
    'valgono per ogni progetto',
    'non richiede file di configurazione',
    'Rilevamento automatico del progetto',
    'Divieti universali del progetto',
    'Sicurezza e dati',
    'Controllo costi',
    'commit-convention.md',
  ])
  const contenuto = leggi('core/rules/GUIDELINES.md').toLowerCase()
  assert.ok(!contenuto.includes('compilare prima di iniziare'))
  assert.ok(!contenuto.includes('contesto del progetto (compilare'))
})

test('i template interni del workflow contengono le sezioni richieste', () => {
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
  contieneTutto('core/templates/decision-log.md', ['Decision Log', 'Alternative', 'Motivazione'])
  contieneTutto('core/templates/learning-log.md', ['Learning Log', 'Cosa abbiamo imparato', 'Come si evita'])
  contieneTutto('core/README.md', ['non richiede copie', 'Non sono configurazione da preparare prima'])
})

test('il template PR di root e quello del nucleo restano allineati', () => {
  const radicePr = leggi('.github/PULL_REQUEST_TEMPLATE.md').replaceAll('\r\n', '\n').trim()
  const nucleoPr = leggi('core/templates/PULL_REQUEST_TEMPLATE.md').replaceAll('\r\n', '\n').trim()
  assert.equal(radicePr, nucleoPr)
})

test('il file AGENTS di root rimanda alla fonte canonica globale', () => {
  contieneTutto('AGENTS.md', ['core/rules/GUIDELINES.md', 'plugin è globale', 'non richiede file di configurazione'])
})

test('il nucleo non contiene vecchi nomi del repository', () => {
  const percorsi = [
    'core/README.md',
    'core/skills/team-workflow/SKILL.md',
    'core/skills/team-debug/SKILL.md',
    'core/rules/GUIDELINES.md',
    'core/rules/commit-convention.md',
  ]
  for (const percorso of percorsi) {
    const contenuto = leggi(percorso).toLowerCase()
    assert.ok(!contenuto.includes('company-workflow'), `${percorso} contiene il vecchio nome company-workflow`)
    assert.ok(!contenuto.includes('company-playbook'), `${percorso} contiene il vecchio nome company-playbook`)
  }
})

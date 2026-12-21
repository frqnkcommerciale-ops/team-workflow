// Test delle verifiche deterministiche, contesto locale, doctor e stato sessione di Team Workflow.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  aggiornaStatoSessione,
  controllaBranch,
  controllaSegretiStaged,
  dottore,
  leggeContesto,
  leggiStatoSessione,
  percorsoStatoSessione,
  registraEvidenzaSessione,
  rilevaContesto,
  TIPI_COMMIT,
  trovaSegreti,
  validaBranch,
  validaCommit,
} from '../core/lib/team-workflow.mjs'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cli = join(radice, 'bin', 'team-workflow.mjs')

/** Esegue git in una cartella di test. */
function git(cwd, argomenti) {
  return execFileSync('git', argomenti, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
}

/** Crea un repository Git temporaneo con branch iniziale indicato. */
function creaRepo(cartella, branch = 'main') {
  git(cartella, ['init', '-q'])
  git(cartella, ['symbolic-ref', 'HEAD', `refs/heads/${branch}`])
}

test('TIPI_COMMIT contiene i tipi convenzionali ammessi', () => {
  assert.deepEqual(TIPI_COMMIT, ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'perf', 'style', 'build', 'ci'])
})

test('validaCommit accetta commit validi con e senza scope e corpo multiriga', () => {
  assert.deepEqual(validaCommit('feat(core): aggiunge controllo segreti'), { valido: true, errori: [] })
  assert.deepEqual(validaCommit('fix: corregge cache contesto\n\nCorpo libero\ncon più righe.'), {
    valido: true,
    errori: [],
  })
})

test('validaCommit rifiuta tipo errato, maiuscola, punto finale e titolo oltre 72 caratteri', () => {
  assert.equal(validaCommit('wip: cosa').valido, false)
  assert.equal(validaCommit('feat(core): Descrizione').valido, false)
  assert.equal(validaCommit('feat(core): descrizione.').valido, false)
  assert.equal(validaCommit(`feat: ${'a'.repeat(70)}`).valido, false)
  assert.equal(validaCommit('').valido, false)
  assert.equal(validaCommit('feat(core): descrizione valida').valido, true)
})

test('validaBranch rifiuta main, master, HEAD e vuoto, accetta branch dedicati', () => {
  for (const nome of ['main', 'master', 'HEAD', '', '   ']) {
    assert.equal(validaBranch(nome).valido, false, `branch ${JSON.stringify(nome)} deve essere non valido`)
  }
  assert.equal(validaBranch('feat/profili-controlli').valido, true)
  assert.equal(validaBranch('fix/bug-123').valido, true)
})

test('trovaSegreti rileva token GitHub, chiave privata e assegnazioni sospette', () => {
  const tokenGithub = `ghp_${'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6q7r8'}`
  const testo = [
    'riga normale',
    `const token = "${tokenGithub}"`,
    ['-----BEGIN', 'RSA PRIVATE', 'KEY-----'].join(' '),
    `aws_access_key_id = "${'AKIA' + '1234567890ABCDEF'}"`,
    `slack = "${'xoxb' + '-' + '1234567890' + '-' + 'abcdefghij'}"`,
    ['password', '=', '"Abc123xyz"'].join(' '),
    ['api_key', ':', '"valore-vero-123"'].join(''),
  ].join('\n')
  const trovati = trovaSegreti(testo)
  const tipi = trovati.map((voce) => `${voce.riga}:${voce.tipo}`)
  assert.ok(tipi.includes('2:token-github'))
  assert.ok(tipi.includes('3:chiave-privata'))
  assert.ok(tipi.includes('4:chiave-aws'))
  assert.ok(tipi.includes('5:token-slack'))
  assert.ok(tipi.includes('6:assegnazione-segreta'))
  assert.ok(tipi.includes('7:assegnazione-segreta'))
})

test('trovaSegreti ignora placeholder e variabili d\'ambiente', () => {
  const testo = [
    'password = "changeme"',
    'password = "example"',
    'token = "your_token"',
    'secret: "***"',
    'api_key: "<inserisci>"',
    'token: "${TOKEN}"',
    'password: "${{ secrets.PASSWORD }}"',
    'api_key = process.env.API_KEY',
    'secret = TODO',
    'password = ""',
    'token = "xxx"',
    'password = "placeholder"',
  ].join('\n')
  assert.deepEqual(trovaSegreti(testo), [])
})

test('controllaSegretiStaged accetta .env.example, rifiuta .env e segreti in diff', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-segreti-'))
  try {
    creaRepo(cartella)
    writeFileSync(join(cartella, '.env.example'), 'API_KEY=example\n')
    writeFileSync(join(cartella, 'buono.txt'), 'contenuto normale\n')
    git(cartella, ['add', '.env.example', 'buono.txt'])
    assert.deepEqual(controllaSegretiStaged(cartella), { valido: true, problemi: [] })

    writeFileSync(join(cartella, '.env'), `${['API_KEY', 'valore-vero'].join('=')}\n`)
    git(cartella, ['add', '.env'])
    const esitoEnv = controllaSegretiStaged(cartella)
    assert.equal(esitoEnv.valido, false)
    assert.ok(esitoEnv.problemi.some((problema) => problema.includes('.env')))
    git(cartella, ['rm', '--cached', '-q', '.env'])

    const tokenGithub = `ghp_${'z9y8x7w6v5u4t3s2r1q0p9o8n7m6l5k4j3i2'}`
    writeFileSync(join(cartella, 'codice.js'), `const token = "${tokenGithub}"\n`)
    git(cartella, ['add', 'codice.js'])
    const esitoDiff = controllaSegretiStaged(cartella)
    assert.equal(esitoDiff.valido, false)
    assert.ok(esitoDiff.problemi.some((problema) => problema.includes('Segreto')))
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('controllaSegretiStaged fallisce con problema chiaro fuori da un repository Git', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-norepo-'))
  try {
    const esito = controllaSegretiStaged(cartella)
    assert.equal(esito.valido, false)
    assert.ok(esito.problemi.length > 0)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('controllaBranch fallisce su main e passa su branch dedicato', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-branch-'))
  try {
    creaRepo(cartella, 'main')
    const suMain = controllaBranch(cartella)
    assert.equal(suMain.valido, false)
    assert.equal(suMain.branch, 'main')
    assert.ok(suMain.errori.length > 0)

    git(cartella, ['symbolic-ref', 'HEAD', 'refs/heads/feat/nuova-funzione'])
    const suFeat = controllaBranch(cartella)
    assert.equal(suFeat.valido, true)
    assert.equal(suFeat.branch, 'feat/nuova-funzione')
    assert.deepEqual(suFeat.errori, [])
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('rilevaContesto deduce linguaggi, comandi e istruzioni da package.json', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-contesto-'))
  try {
    writeFileSync(
      join(cartella, 'package.json'),
      JSON.stringify({ scripts: { dev: 'node index.js', build: 'tsc', test: 'node --test', lint: 'eslint .' } }),
    )
    writeFileSync(join(cartella, 'README.md'), '# Prova\n')
    const contesto = rilevaContesto(cartella)
    assert.equal(contesto.radice, resolve(cartella))
    assert.ok(contesto.linguaggi.includes('JavaScript/Node'))
    assert.equal(contesto.comandi.avvio, 'npm run dev')
    assert.equal(contesto.comandi.build, 'npm run build')
    assert.equal(contesto.comandi.test, 'npm run test')
    assert.equal(contesto.comandi.lint, 'npm run lint')
    assert.deepEqual(contesto.istruzioni, ['README.md'])
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('rilevaContesto su cartella vuota restituisce liste vuote senza errori', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-vuota-'))
  try {
    const contesto = rilevaContesto(cartella)
    assert.deepEqual(contesto.linguaggi, [])
    assert.deepEqual(contesto.istruzioni, [])
    assert.equal(contesto.comandi.test, null)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('leggeContesto usa la cache fuori dal repository e la rigenera con aggiorna', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-cache-'))
  try {
    writeFileSync(join(cartella, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }))
    const primo = leggeContesto(cartella)
    assert.ok(primo.rilevatoIl)
    assert.equal(primo.comandi.test, 'npm run test')

    // Aggiunge uno script: senza aggiorna la cache resta quella precedente.
    writeFileSync(
      join(cartella, 'package.json'),
      JSON.stringify({ scripts: { test: 'node --test', build: 'npm run compila' } }),
    )
    const dallaCache = leggeContesto(cartella)
    assert.equal(dallaCache.comandi.build, null)
    assert.equal(dallaCache.rilevatoIl, primo.rilevatoIl)

    const aggiornato = leggeContesto(cartella, { aggiorna: true })
    assert.equal(aggiornato.comandi.build, 'npm run build')
    assert.notEqual(aggiornato.rilevatoIl, null)
    assert.equal(existsSync(join(cartella, '.team-workflow')), false)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('dottore valuta installazione OpenCode corretta e segnala plugin mancante o diverso', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-doctor-'))
  try {
    const adapter = join(radice, 'adapters', 'opencode')
    cpSync(join(adapter, 'plugin', 'team-workflow'), join(cartella, 'plugins', 'team-workflow'), { recursive: true })
    cpSync(join(adapter, 'skills'), join(cartella, 'skills'), { recursive: true })
    cpSync(join(adapter, 'commands'), join(cartella, 'commands'), { recursive: true })
    cpSync(join(adapter, 'agents'), join(cartella, 'agents'), { recursive: true })

    // File estranei dell'utente in skills e commands non devono generare problemi.
    mkdirSync(join(cartella, 'skills', 'skill-utente'), { recursive: true })
    writeFileSync(join(cartella, 'skills', 'skill-utente', 'SKILL.md'), '# Utente\n')
    writeFileSync(join(cartella, 'commands', 'comando-utente.md'), '# Utente\n')

    const sano = dottore({ cartellaOpencode: cartella, radicePacchetto: radice })
    assert.deepEqual(sano.problemi, [])
    assert.equal(sano.valido, true)
    assert.ok(sano.controllati > 0)

    const indexPlugin = join(cartella, 'plugins', 'team-workflow', 'index.js')
    const originale = readFileSync(indexPlugin, 'utf8')
    writeFileSync(indexPlugin, `${originale}\n// modifica locale\n`)
    const diverso = dottore({ cartellaOpencode: cartella, radicePacchetto: radice })
    assert.equal(diverso.valido, false)
    assert.ok(diverso.problemi.some((problema) => problema.includes('index.js')))

    writeFileSync(indexPlugin, originale.replace(/\r\n/g, '\n').replace(/\n/g, '\r\n'))
    assert.equal(dottore({ cartellaOpencode: cartella, radicePacchetto: radice }).valido, true)

    rmSync(join(cartella, 'plugins', 'team-workflow', 'package.json'))
    const mancante = dottore({ cartellaOpencode: cartella, radicePacchetto: radice })
    assert.equal(mancante.valido, false)
    assert.ok(mancante.problemi.some((problema) => problema.includes('package.json')))

    const extra = dottore({ cartellaOpencode: cartella, radicePacchetto: radice })
    assert.ok(extra.problemi.length >= 1)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('stato sessione: default, aggiornamento, evidenza e file fuori dal repository', () => {
  const id = `test-${randomUUID()}`
  const percorso = percorsoStatoSessione(id)
  try {
    assert.ok(percorso.startsWith(join(tmpdir(), 'team-workflow', 'sessioni')))
    assert.equal(percorso.startsWith(radice), false)
    assert.deepEqual(leggiStatoSessione(id), { attiva: false, profilo: null, evidenze: [], aggiornatoIl: null })

    const aggiornato = aggiornaStatoSessione(id, { attiva: true, profilo: 'sviluppo' })
    assert.equal(aggiornato.attiva, true)
    assert.equal(aggiornato.profilo, 'sviluppo')
    assert.deepEqual(aggiornato.evidenze, [])
    assert.ok(aggiornato.aggiornatoIl)
    assert.ok(existsSync(percorso))

    const conEvidenza = registraEvidenzaSessione(id, {
      passo: 'test',
      comando: 'npm test',
      esito: 'ok',
      dettaglio: 'tutti i test passano',
    })
    assert.equal(conEvidenza.evidenze.length, 1)
    assert.equal(conEvidenza.evidenze[0].passo, 'test')
    assert.equal(conEvidenza.evidenze[0].esito, 'ok')
    assert.ok(conEvidenza.evidenze[0].timestamp)

    const dopoPatch = aggiornaStatoSessione(id, { profilo: 'revisione' })
    assert.equal(dopoPatch.profilo, 'revisione')
    assert.equal(dopoPatch.evidenze.length, 1)
    assert.equal(leggiStatoSessione(id).evidenze[0].comando, 'npm test')
  } finally {
    rmSync(percorso, { force: true })
  }
})

test('percorsoStatoSessione sanifica identificativi con caratteri non sicuri', () => {
  const percorso = percorsoStatoSessione('../fuori sessione')
  assert.ok(percorso.startsWith(join(tmpdir(), 'team-workflow', 'sessioni')))
  assert.equal(percorso.includes('..'), false)
})

test('CLI check commit restituisce exit code coerente', () => {
  const valido = spawnSync(process.execPath, [cli, 'check', 'commit', 'feat(core): nuovo controllo'], {
    cwd: radice,
    encoding: 'utf8',
  })
  assert.equal(valido.status, 0)
  assert.match(valido.stdout, /Commit valido/)

  const nonValido = spawnSync(process.execPath, [cli, 'check', 'commit', 'Feat: sbagliato'], {
    cwd: radice,
    encoding: 'utf8',
  })
  assert.equal(nonValido.status, 1)
  assert.ok(nonValido.stderr.length > 0)
})

test('CLI context stampa JSON del contesto della cartella corrente', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-cli-context-'))
  try {
    writeFileSync(join(cartella, 'package.json'), JSON.stringify({ scripts: { test: 'node --test' } }))
    const esito = spawnSync(process.execPath, [cli, 'context'], { cwd: cartella, encoding: 'utf8' })
    assert.equal(esito.status, 0)
    const contesto = JSON.parse(esito.stdout)
    assert.ok(contesto.linguaggi.includes('JavaScript/Node'))
    assert.equal(contesto.comandi.test, 'npm run test')
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

test('CLI check branch in repository temporaneo usa la cartella corrente', () => {
  const cartella = mkdtempSync(join(tmpdir(), 'team-workflow-cli-branch-'))
  try {
    creaRepo(cartella, 'main')
    const suMain = spawnSync(process.execPath, [cli, 'check', 'branch'], { cwd: cartella, encoding: 'utf8' })
    assert.equal(suMain.status, 1)

    git(cartella, ['symbolic-ref', 'HEAD', 'refs/heads/feat/prova'])
    const suFeat = spawnSync(process.execPath, [cli, 'check', 'branch'], { cwd: cartella, encoding: 'utf8' })
    assert.equal(suFeat.status, 0)
  } finally {
    rmSync(cartella, { recursive: true, force: true })
  }
})

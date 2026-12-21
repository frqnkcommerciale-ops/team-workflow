// Verifiche deterministiche, contesto locale con cache fuori Git, doctor e stato sessione per Team Workflow.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, statSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const TIPI_COMMIT = ['feat', 'fix', 'docs', 'refactor', 'test', 'chore', 'perf', 'style', 'build', 'ci']

const FORMATO_COMMIT = /^(feat|fix|docs|refactor|test|chore|perf|style|build|ci)(\([^()\s]+\))?: (.+)$/
const LUNGHEZZA_MASSIMA_TITOLO = 72

/** Crea la cartella con permessi del solo utente corrente, se il sistema li supporta. */
function assicuraCartellaPrivata(cartella) {
  mkdirSync(cartella, { recursive: true, mode: 0o700 })
  try {
    chmodSync(cartella, 0o700)
  } catch {
    // Su Windows i permessi POSIX non sono applicabili: la cartella resta valida.
  }
}

/** Valida un messaggio di commit secondo la convenzione del repository. */
export function validaCommit(messaggio) {
  const errori = []
  const testo = typeof messaggio === 'string' ? messaggio : ''
  const primaRiga = (testo.split(/\r?\n/)[0] ?? '').trimEnd()

  if (!primaRiga.trim()) {
    errori.push('La prima riga del commit è vuota.')
    return { valido: false, errori }
  }

  const trovato = primaRiga.match(FORMATO_COMMIT)
  if (!trovato) {
    errori.push('Formato non valido: usa "tipo(ambito): descrizione" con tipo ammesso.')
    const tipo = primaRiga.match(/^([^(:]+)/)?.[1]
    if (tipo && !TIPI_COMMIT.includes(tipo)) {
      errori.push(`Tipo non ammesso: ${tipo}. Tipi ammessi: ${TIPI_COMMIT.join(', ')}.`)
    }
  } else {
    const descrizione = trovato[3]
    if (!/^\p{Ll}/u.test(descrizione)) {
      errori.push('La descrizione deve iniziare con una lettera minuscola.')
    }
    if (descrizione.endsWith('.')) {
      errori.push('La descrizione non deve terminare con il punto.')
    }
  }

  if (primaRiga.length > LUNGHEZZA_MASSIMA_TITOLO) {
    errori.push(`La prima riga supera ${LUNGHEZZA_MASSIMA_TITOLO} caratteri (${primaRiga.length}).`)
  }

  return { valido: errori.length === 0, errori }
}

/** Valida il nome di un branch di lavoro dedicato. */
export function validaBranch(nome) {
  const errori = []
  const branch = typeof nome === 'string' ? nome.trim() : ''
  if (!branch) {
    errori.push('Nome del branch vuoto.')
    return { valido: false, errori }
  }
  if (['main', 'master', 'HEAD'].includes(branch)) {
    errori.push(`Branch non ammesso per le modifiche: ${branch}. Crea un branch dedicato.`)
  }
  return { valido: errori.length === 0, errori }
}

/** Controlla se un valore assegnato è un placeholder evidente. */
function valorePlaceholder(valore) {
  const pulito = valore.trim().replace(/^["'`]|["'`,;]+$/g, '').trim()
  if (!pulito) return true
  const minuscolo = pulito.toLowerCase()
  if (minuscolo.startsWith('${') || minuscolo.includes('${{ secrets.')) return true
  if (minuscolo.startsWith('process.env')) return true
  if (pulito.startsWith('<') && pulito.endsWith('>')) return true
  const segnaposto = ['example', 'xxx', 'your_', '***', 'changeme', 'todo', 'placeholder', 'redacted', 'dummy']
  return segnaposto.some((voce) => minuscolo.includes(voce))
}

/** Cerca segreti plausibili in un testo e restituisce riga 1-based e tipo. */
export function trovaSegreti(testo) {
  const trovati = []
  const righe = String(testo ?? '').split(/\r?\n/)
  for (let indice = 0; indice < righe.length; indice++) {
    const riga = righe[indice]
    const numero = indice + 1
    if (/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(riga)) {
      trovati.push({ riga: numero, tipo: 'chiave-privata' })
    }
    if (/github_pat_[A-Za-z0-9_]{20,}/.test(riga) || /gh[pousr]_[A-Za-z0-9]{20,}/.test(riga)) {
      trovati.push({ riga: numero, tipo: 'token-github' })
    }
    if (/(?<![A-Za-z0-9])AKIA[0-9A-Z]{16}(?![A-Za-z0-9])/.test(riga)) {
      trovati.push({ riga: numero, tipo: 'chiave-aws' })
    }
    if (/xox[baprs]-[A-Za-z0-9-]{10,}/.test(riga)) {
      trovati.push({ riga: numero, tipo: 'token-slack' })
    }
    // Chiave anche tra virgolette (JSON/JS); il valore non deve essere un confronto o una chiamata.
    const assegnazione = riga.match(/(?:^|[^A-Za-z0-9_])["']?(password|passwd|secret|token|api[_-]?key)["']?\s*[:=]\s*(.+)$/i)
    if (assegnazione) {
      const valore = assegnazione[2].trim()
      const dichiarazioneCodice = /^\s*(?:const|let|var|final|public|private|protected)\s/.test(riga)
      const codice =
        valore.startsWith('=') ||
        (dichiarazioneCodice && !/^["'`]/.test(valore)) ||
        /^[A-Za-z_$][\w$.]*\s*\(/.test(valore) ||
        /^(process\.env|os\.environ|import\.meta\.env|ENV\[|getenv\()/.test(valore)
      if (!codice && !valorePlaceholder(valore)) {
        trovati.push({ riga: numero, tipo: 'assegnazione-segreta' })
      }
    }
  }
  return trovati
}

/** Controlla file e segreti nello stage Git corrente. */
export function controllaSegretiStaged(cwd = process.cwd()) {
  const problemi = []
  let nomiFile = ''
  let diff = ''
  try {
    nomiFile = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
    diff = execFileSync('git', ['diff', '--cached', '--unified=0', '--no-color'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    })
  } catch (errore) {
    const dettaglio = (errore.stderr || errore.message || '').toString().trim()
    return {
      valido: false,
      problemi: [`Impossibile controllare lo stage Git in ${cwd}: ${dettaglio || 'git non disponibile o cartella non Git.'}`],
    }
  }

  for (const file of nomiFile.split(/\r?\n/).filter(Boolean)) {
    const nome = basename(file)
    if (/^\.env(\..+)?$/.test(nome) && nome !== '.env.example') {
      problemi.push(`File di ambiente in stage: ${file}`)
    }
  }

  let rigaCorrente = 0
  let fileCorrente = null
  for (const riga of diff.split(/\r?\n/)) {
    if (riga.startsWith('+++ b/')) {
      fileCorrente = riga.slice('+++ b/'.length)
      continue
    }
    if (riga.startsWith('+++') || riga.startsWith('---')) continue
    if (riga.startsWith('@@')) {
      const match = riga.match(/\+(\d+)/)
      rigaCorrente = match ? Number(match[1]) : 0
      continue
    }
    if (riga.startsWith('+')) {
      // Il contenuto del segreto non viene mai riportato in messaggi, log o transcript.
      const contenuto = riga.slice(1)
      for (const segreto of trovaSegreti(contenuto)) {
        problemi.push(
          `Segreto ${segreto.tipo} in ${fileCorrente || 'file non noto'} alla riga ${rigaCorrente || '?'}`,
        )
      }
      rigaCorrente += 1
    } else if (!riga.startsWith('-')) {
      rigaCorrente += 1
    }
  }

  return { valido: problemi.length === 0, problemi }
}

/** Controlla il branch Git corrente. */
export function controllaBranch(cwd = process.cwd()) {
  let branch = ''
  try {
    branch = execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    }).trim()
  } catch (errore) {
    // Su repository senza commit rev-parse può fallire: prova a leggere il riferimento simbolico.
    try {
      branch = execFileSync('git', ['symbolic-ref', '--short', 'HEAD'], {
        cwd,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }).trim()
    } catch {
      const dettaglio = (errore.stderr || errore.message || '').toString().trim()
      return {
        valido: false,
        branch: null,
        errori: [`Impossibile leggere il branch Git in ${cwd}: ${dettaglio || 'git non disponibile o cartella non Git.'}`],
      }
    }
  }
  const esito = validaBranch(branch)
  return { valido: esito.valido, branch, errori: esito.errori }
}

/** Divide un comando shell in segmenti separati da ;, &&, ||, | e newline, rispettando le virgolette. */
function segmentiShell(comando) {
  const segmenti = []
  let corrente = ''
  let virgolette = null
  const chiudi = () => {
    if (corrente.trim()) segmenti.push(corrente.trim())
    corrente = ''
  }
  for (let indice = 0; indice < comando.length; indice++) {
    const carattere = comando[indice]
    if (virgolette) {
      corrente += carattere
      if (carattere === virgolette) virgolette = null
    } else if (carattere === '"' || carattere === "'") {
      virgolette = carattere
      corrente += carattere
    } else if (';|&\n'.includes(carattere)) {
      chiudi()
    } else {
      corrente += carattere
    }
  }
  chiudi()
  return segmenti
}

/** Tokenizza un segmento shell rimuovendo le virgolette di raggruppamento. */
function tokenizza(segmento) {
  const token = []
  let corrente = ''
  let inParola = false
  let virgolette = null
  for (let indice = 0; indice < segmento.length; indice++) {
    const carattere = segmento[indice]
    if (virgolette) {
      if (carattere === virgolette) virgolette = null
      else corrente += carattere
      inParola = true
    } else if (carattere === '"' || carattere === "'") {
      virgolette = carattere
      inParola = true
    } else if (/\s/.test(carattere)) {
      if (inParola) {
        token.push(corrente)
        corrente = ''
        inParola = false
      }
    } else {
      corrente += carattere
      inParola = true
    }
  }
  if (inParola) token.push(corrente)
  return token
}

/** Estrae le invocazioni git commit/push dai segmenti del comando, con la cartella -C effettiva. */
function invocazioniGit(comando, cwdBase) {
  const invocazioni = []
  for (const segmento of segmentiShell(comando)) {
    const token = tokenizza(segmento)
    let indice = 0
    while (indice < token.length && /^[A-Za-z_][A-Za-z0-9_]*=/.test(token[indice])) indice += 1
    const nome = basename(token[indice] ?? '').toLowerCase().replace(/\.exe$/, '')
    if (nome !== 'git') continue
    indice += 1
    let cwd = cwdBase
    while (indice < token.length) {
      const voce = token[indice]
      if (voce === '-C' && indice + 1 < token.length) {
        cwd = resolve(cwd, token[indice + 1])
        indice += 2
        continue
      }
      if ((voce === '-c' || voce === '--git-dir' || voce === '--work-tree') && indice + 1 < token.length) {
        indice += 2
        continue
      }
      if (voce.startsWith('-')) {
        indice += 1
        continue
      }
      break
    }
    const sottoComando = token[indice]
    if (sottoComando !== 'commit' && sottoComando !== 'push') continue
    invocazioni.push({ sottoComando, args: token.slice(indice + 1), cwd })
  }
  return invocazioni
}

/** Estrae i messaggi da -m, --message e -F da un invocazione git commit. */
function messaggiCommitDaArgs(args, cwd) {
  const messaggi = []
  const leggiFile = (file) => {
    try {
      messaggi.push(readFileSync(resolve(cwd, file), 'utf8'))
    } catch {
      // File non leggibile: il messaggio resta non verificabile.
    }
  }
  for (let indice = 0; indice < args.length; indice++) {
    const voce = args[indice]
    if (voce === '-m' || voce === '--message') {
      if (indice + 1 < args.length) messaggi.push(args[++indice])
    } else if (voce.startsWith('--message=')) {
      messaggi.push(voce.slice('--message='.length))
    } else if (/^-[^-]*m/.test(voce)) {
      const resto = voce.slice(voce.indexOf('m') + 1)
      if (resto) messaggi.push(resto)
      else if (indice + 1 < args.length) messaggi.push(args[++indice])
    } else if (voce === '-F' || voce === '--file') {
      if (indice + 1 < args.length) leggiFile(args[++indice])
    } else if (voce.startsWith('--file=')) {
      leggiFile(voce.slice('--file='.length))
    }
  }
  return messaggi
}

/** Controlla se un comando git push ha come destinazione esplicita main o master. */
function pushVersoPrincipale(args) {
  const posizionali = args.filter((voce) => !voce.startsWith('-'))
  for (const refspec of posizionali.slice(1)) {
    const senzaForza = refspec.replace(/^\+/, '')
    const destinazione = senzaForza.includes(':')
      ? senzaForza.slice(senzaForza.lastIndexOf(':') + 1)
      : senzaForza
    const nome = destinazione.replace(/^refs\/heads\//, '')
    if (nome === 'main' || nome === 'master') return true
  }
  return false
}

/**
 * Controlla un comando shell git commit o push prima dell'esecuzione.
 * Restituisce valido:true per comandi non Git o eseguiti fuori da un repository.
 */
export function controllaComandoGit({ comando = '', cwd = process.cwd() } = {}) {
  const invocazioni = invocazioniGit(String(comando ?? ''), cwd)
  if (invocazioni.length === 0) return { valido: true, errori: [] }

  const ramo = controllaBranch(invocazioni[0].cwd)
  if (ramo.branch === null) {
    // Fuori da un repository Git il comando fallirà da solo: non bloccare altri comandi.
    if (/not a git repository/i.test(ramo.errori.join(' '))) return { valido: true, errori: [] }
    return { valido: false, errori: ramo.errori }
  }

  const errori = []
  if (!ramo.valido) errori.push(...ramo.errori)
  const push = invocazioni.filter((voce) => voce.sottoComando === 'push')
  const commit = invocazioni.filter((voce) => voce.sottoComando === 'commit')
  if (push.some((voce) => pushVersoPrincipale(voce.args))) {
    errori.push('Push diretto su main/master non consentito.')
  }
  if (commit.length > 0) {
    for (const invocazione of commit) {
      const messaggi = messaggiCommitDaArgs(invocazione.args, invocazione.cwd)
      if (messaggi.length === 0) continue
      const esito = validaCommit(messaggi.join('\n\n'))
      if (!esito.valido) errori.push(...esito.errori.map((errore) => `Commit: ${errore}`))
    }
    const segreti = controllaSegretiStaged(commit[0].cwd)
    if (!segreti.valido) errori.push(...segreti.problemi.map((problema) => `Segreti: ${problema}`))
  }
  return { valido: errori.length === 0, errori }
}

/** Rileva stack, comandi e istruzioni esistenti nella cartella indicata. */
export function rilevaContesto(cwd) {
  const radice = resolve(cwd || process.cwd())
  const esiste = (file) => existsSync(join(radice, file))
  const linguaggi = []
  const aggiungi = (valore) => {
    if (!linguaggi.includes(valore)) linguaggi.push(valore)
  }
  const comandi = { avvio: null, build: null, test: null, lint: null }

  if (esiste('package.json')) {
    aggiungi('JavaScript/Node')
    try {
      const pacchetto = JSON.parse(readFileSync(join(radice, 'package.json'), 'utf8'))
      const script = pacchetto && typeof pacchetto.scripts === 'object' && pacchetto.scripts ? pacchetto.scripts : {}
      const scriptAvvio = script.start ? 'start' : script.dev ? 'dev' : script.serve ? 'serve' : null
      if (scriptAvvio) comandi.avvio = `npm run ${scriptAvvio}`
      if (script.build) comandi.build = 'npm run build'
      if (script.test) comandi.test = 'npm run test'
      if (script.lint) comandi.lint = 'npm run lint'
    } catch {
      // package.json non leggibile: il linguaggio resta rilevato senza comandi.
    }
  }
  if (esiste('pyproject.toml') || esiste('requirements.txt')) {
    aggiungi('Python')
    if (!comandi.test) comandi.test = 'pytest'
  }
  if (esiste('go.mod')) {
    aggiungi('Go')
    if (!comandi.build) comandi.build = 'go build ./...'
    if (!comandi.test) comandi.test = 'go test ./...'
    if (!comandi.lint) comandi.lint = 'go vet ./...'
  }
  if (esiste('Cargo.toml')) {
    aggiungi('Rust')
    if (!comandi.build) comandi.build = 'cargo build'
    if (!comandi.test) comandi.test = 'cargo test'
    if (!comandi.lint) comandi.lint = 'cargo clippy'
  }
  if (esiste('pom.xml')) {
    aggiungi('Java')
  }
  if (esiste('build.gradle') || esiste('build.gradle.kts')) {
    aggiungi(esiste('build.gradle.kts') ? 'Kotlin' : 'Java')
  }

  const istruzioni = ['README.md', 'AGENTS.md', 'CLAUDE.md', 'CONTRIBUTING.md'].filter(esiste)

  return { radice, linguaggi, comandi, istruzioni }
}

/** Percorso del file di cache del contesto, sempre fuori dal repository. */
function percorsoCacheContesto(cwd) {
  let reale
  try {
    reale = realpathSync(cwd)
  } catch {
    reale = resolve(cwd)
  }
  const hash = createHash('sha256').update(reale).digest('hex')
  return join(tmpdir(), 'team-workflow', 'contesto', `${hash}.json`)
}

/** Legge il contesto dalla cache locale o lo rileva e salva. */
export function leggeContesto(cwd = process.cwd(), { aggiorna = false } = {}) {
  const percorso = percorsoCacheContesto(cwd)
  if (!aggiorna && existsSync(percorso)) {
    try {
      return JSON.parse(readFileSync(percorso, 'utf8'))
    } catch {
      // Cache non valida: viene rigenerata.
    }
  }
  const contesto = { ...rilevaContesto(cwd), rilevatoIl: new Date().toISOString() }
  assicuraCartellaPrivata(dirname(percorso))
  writeFileSync(percorso, JSON.stringify(contesto, null, 2), { mode: 0o600 })
  return contesto
}

/** Elenca ricorsivamente i file di una cartella come percorsi relativi con separatore "/". */
function elencaFile(cartella) {
  if (!existsSync(cartella) || !statSync(cartella).isDirectory()) return []
  const risultati = []
  const visita = (corrente) => {
    for (const voce of readdirSync(corrente, { withFileTypes: true })) {
      const completo = join(corrente, voce.name)
      if (voce.isDirectory()) visita(completo)
      else if (voce.isFile()) risultati.push(relative(cartella, completo).split('\\').join('/'))
    }
  }
  visita(cartella)
  return risultati.sort()
}

const normalizzaTesto = (testo) => testo.replace(/\r\n/g, '\n')

/** Confronta l'installazione OpenCode con gli adapter del pacchetto. */
export function dottore({
  cartellaOpencode = process.env.XDG_CONFIG_HOME
    ? join(process.env.XDG_CONFIG_HOME, 'opencode')
    : join(homedir(), '.config', 'opencode'),
  radicePacchetto = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..'),
} = {}) {
  const problemi = []
  let controllati = 0
  const adapter = join(radicePacchetto, 'adapters', 'opencode')
  const config = resolve(cartellaOpencode)

  // Plugin: confronto completo di tutti i file, inclusi file extra nella cartella del plugin.
  const pluginSorgente = join(adapter, 'plugin', 'team-workflow')
  const pluginDestinazione = join(config, 'plugins', 'team-workflow')
  const filePluginAttesi = elencaFile(pluginSorgente)
  const filePluginPresenti = elencaFile(pluginDestinazione)
  for (const file of filePluginAttesi) {
    controllati += 1
    const atteso = join(pluginSorgente, file)
    const trovato = join(pluginDestinazione, file)
    if (!existsSync(trovato)) {
      problemi.push(`Plugin: file mancante ${file}`)
      continue
    }
    if (normalizzaTesto(readFileSync(atteso, 'utf8')) !== normalizzaTesto(readFileSync(trovato, 'utf8'))) {
      problemi.push(`Plugin: contenuto diverso in ${file}`)
    }
  }
  for (const file of filePluginPresenti) {
    if (!filePluginAttesi.includes(file)) {
      controllati += 1
      problemi.push(`Plugin: file extra non previsto ${file}`)
    }
  }

  // Skill: solo SKILL.md attesi, gli extra dell'utente vengono ignorati.
  const cartellaSkillSorgente = join(adapter, 'skills')
  if (existsSync(cartellaSkillSorgente)) {
    for (const skill of readdirSync(cartellaSkillSorgente, { withFileTypes: true }).filter((voce) => voce.isDirectory())) {
      const relativo = join(skill.name, 'SKILL.md')
      controllati += 1
      const atteso = join(cartellaSkillSorgente, skill.name, 'SKILL.md')
      const trovato = join(config, 'skills', skill.name, 'SKILL.md')
      if (!existsSync(trovato)) {
        problemi.push(`Skill: file mancante ${relative(config, trovato)}`)
        continue
      }
      if (normalizzaTesto(readFileSync(atteso, 'utf8')) !== normalizzaTesto(readFileSync(trovato, 'utf8'))) {
        problemi.push(`Skill: contenuto diverso in ${relativo}`)
      }
    }
  }

  // Comandi e agenti: solo file .md attesi, gli extra dell'utente vengono ignorati.
  for (const tipo of ['commands', 'agents']) {
    const sorgente = join(adapter, tipo)
    if (!existsSync(sorgente)) continue
    for (const file of readdirSync(sorgente).filter((voce) => voce.endsWith('.md'))) {
      controllati += 1
      const atteso = join(sorgente, file)
      const trovato = join(config, tipo, file)
      if (!existsSync(trovato)) {
        problemi.push(`${tipo}: file mancante ${tipo}/${file}`)
        continue
      }
      if (normalizzaTesto(readFileSync(atteso, 'utf8')) !== normalizzaTesto(readFileSync(trovato, 'utf8'))) {
        problemi.push(`${tipo}: contenuto diverso in ${tipo}/${file}`)
      }
    }
  }

  return { valido: problemi.length === 0, problemi, controllati }
}

const STATO_SESSIONE_PREDEFINITO = { attiva: false, profilo: null, evidenze: [], aggiornatoIl: null }

/** Percorso del file di stato sessione, sempre fuori dal repository. */
export function percorsoStatoSessione(sessionID) {
  const originale = String(sessionID ?? '')
  const sanificato = originale.replace(/[^A-Za-z0-9._-]/g, '_').replace(/\.{2,}/g, '_')
  const hashBreve = createHash('sha256').update(originale).digest('hex').slice(0, 8)
  const sicuro =
    originale && sanificato === originale && originale !== '.' && originale !== '..' && originale.length <= 80
  const nome = sicuro ? originale : `${sanificato.slice(0, 40) || 'sessione'}-${hashBreve}`
  return join(tmpdir(), 'team-workflow', 'sessioni', `${nome}.json`)
}

/** Legge lo stato sessione, restituendo i valori predefiniti se assente. */
export function leggiStatoSessione(sessionID) {
  const percorso = percorsoStatoSessione(sessionID)
  if (!existsSync(percorso)) {
    return { ...STATO_SESSIONE_PREDEFINITO, evidenze: [] }
  }
  try {
    const letto = JSON.parse(readFileSync(percorso, 'utf8'))
    return {
      ...STATO_SESSIONE_PREDEFINITO,
      ...letto,
      evidenze: Array.isArray(letto.evidenze) ? letto.evidenze : [],
    }
  } catch {
    return { ...STATO_SESSIONE_PREDEFINITO, evidenze: [] }
  }
}

/** Scrive lo stato sessione su disco creando la cartella se necessario. */
function scriviStatoSessione(sessionID, stato) {
  const percorso = percorsoStatoSessione(sessionID)
  assicuraCartellaPrivata(dirname(percorso))
  writeFileSync(percorso, JSON.stringify(stato, null, 2), { mode: 0o600 })
  return stato
}

/** Aggiorna lo stato sessione con merge superficiale e timestamp ISO. */
export function aggiornaStatoSessione(sessionID, patch = {}) {
  const corrente = leggiStatoSessione(sessionID)
  const prossimo = { ...corrente, ...patch }
  if (!Object.hasOwn(patch, 'evidenze') || !Array.isArray(patch.evidenze)) {
    prossimo.evidenze = corrente.evidenze
  }
  prossimo.aggiornatoIl = new Date().toISOString()
  return scriviStatoSessione(sessionID, prossimo)
}

/** Registra un'evidenza di esecuzione nello stato sessione con timestamp ISO. */
export function registraEvidenzaSessione(sessionID, { passo, comando, esito, dettaglio } = {}) {
  const stato = leggiStatoSessione(sessionID)
  const timestamp = new Date().toISOString()
  const evidenza = {
    passo: passo ?? null,
    comando: comando ?? null,
    esito: esito ?? null,
    dettaglio: dettaglio ?? null,
    timestamp,
  }
  const prossimo = {
    ...stato,
    evidenze: [...stato.evidenze, evidenza],
    aggiornatoIl: timestamp,
  }
  return scriviStatoSessione(sessionID, prossimo)
}

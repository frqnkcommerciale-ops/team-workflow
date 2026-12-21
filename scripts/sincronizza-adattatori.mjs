// Generazione e verifica degli adattatori Claude CLI e OpenCode CLI dal nucleo condiviso.
// Uso: node scripts/sincronizza-adattatori.mjs [--check]
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const soloControllo = process.argv.includes('--check')

/** Normalizzazione delle righe a LF per confronti stabili tra Windows e gli altri sistemi. */
function normalizza(testo) {
  return testo.replaceAll('\r\n', '\n')
}

/** Lettura di un file del repository come testo normalizzato. */
function leggi(percorso) {
  return normalizza(readFileSync(join(radice, percorso), 'utf8'))
}

/** Estrazione di descrizione e corpo da un file Markdown con frontmatter semplice. */
function separaFrontmatter(percorso) {
  const contenuto = leggi(percorso)
  const match = contenuto.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!match) throw new Error(`Frontmatter mancante in ${percorso}`)
  const descrizione = match[1]
    .split('\n')
    .find((riga) => riga.startsWith('description:'))
  if (!descrizione) throw new Error(`Descrizione mancante in ${percorso}`)
  return { descrizione: descrizione.slice('description:'.length).trim(), corpo: match[2].trimStart() }
}

/** Mappa dei file attesi per un adattatore. */
function fileAttesi(target) {
  const mappa = new Map()
  for (const file of readdirSync(join(radice, 'core', 'skills'))) {
    const percorso = `core/skills/${file}/SKILL.md`
    mappa.set(`adapters/${target}/skills/${file}/SKILL.md`, leggi(percorso))
  }
  for (const file of readdirSync(join(radice, 'core', 'commands'))) {
    if (!file.endsWith('.md')) continue
    // In OpenCode /team-toggle è un comando nativo del plugin, non un comando Markdown.
    if (target === 'opencode' && file === 'team-toggle.md') continue
    mappa.set(`adapters/${target}/commands/${file}`, leggi(`core/commands/${file}`))
  }
  for (const file of readdirSync(join(radice, 'core', 'agents'))) {
    if (!file.endsWith('.md')) continue
    const { descrizione, corpo } = separaFrontmatter(`core/agents/${file}`)
    const nome = file.replace(/\.md$/, '')
    const modalita = target === 'opencode' ? '\nmode: subagent' : ''
    mappa.set(
      `adapters/${target}/agents/${file}`,
      `---\nname: ${nome}\ndescription: ${descrizione}${modalita}\n---\n\n${corpo}`,
    )
  }
  mappa.set(`adapters/${target}/rules/GUIDELINES.md`, leggi('core/rules/GUIDELINES.md'))
  mappa.set(`adapters/${target}/rules/commit-convention.md`, leggi('core/rules/commit-convention.md'))
  // Il modulo condiviso dei controlli viene copiato in entrambi gli adattatori.
  if (target === 'claude') {
    mappa.set('adapters/claude/lib/team-workflow.mjs', leggi('core/lib/team-workflow.mjs'))
  } else {
    mappa.set(
      'adapters/opencode/plugin/team-workflow/lib/team-workflow.mjs',
      leggi('core/lib/team-workflow.mjs'),
    )
  }
  if (target === 'opencode') {
    // Il plugin OpenCode legge le regole dalla propria cartella dentro plugins/.
    mappa.set(
      'adapters/opencode/plugin/team-workflow/rules/GUIDELINES.md',
      leggi('core/rules/GUIDELINES.md'),
    )
    mappa.set(
      'adapters/opencode/plugin/team-workflow/rules/commit-convention.md',
      leggi('core/rules/commit-convention.md'),
    )
  }
  // La versione del pacchetto npm è la fonte unica anche per i manifest degli adattatori.
  const versione = JSON.parse(leggi('package.json')).version
  const manifest =
    target === 'claude'
      ? 'adapters/claude/.claude-plugin/plugin.json'
      : 'adapters/opencode/plugin/team-workflow/package.json'
  const datiManifest = JSON.parse(leggi(manifest))
  datiManifest.version = versione
  mappa.set(manifest, `${JSON.stringify(datiManifest, null, 2)}\n`)
  return mappa
}

/** Elenco ricorsivo dei file dentro una cartella relativa alla radice. */
function elencaFile(percorsoRelativo) {
  const assoluto = join(radice, percorsoRelativo)
  if (!existsSync(assoluto)) return []
  const risultati = []
  for (const voce of readdirSync(assoluto)) {
    const figlio = join(percorsoRelativo, voce)
    if (statSync(join(radice, figlio)).isDirectory()) risultati.push(...elencaFile(figlio))
    else risultati.push(figlio.replaceAll('\\', '/'))
  }
  return risultati
}

let problemi = 0
for (const target of ['claude', 'opencode']) {
  const attesi = fileAttesi(target)
  if (soloControllo) {
    for (const [percorso, contenuto] of attesi) {
      const assoluto = join(radice, percorso)
      if (!existsSync(assoluto)) {
        console.error(`MANCANTE: ${percorso}`)
        problemi++
        continue
      }
      if (normalizza(readFileSync(assoluto, 'utf8')) !== contenuto) {
        console.error(`DIVERSO: ${percorso}`)
        problemi++
      }
    }
    const cartelleGenerate =
      target === 'opencode'
        ? ['skills', 'commands', 'agents', 'rules', 'lib', 'plugin/team-workflow/rules', 'plugin/team-workflow/lib']
        : ['skills', 'commands', 'agents', 'rules', 'lib']
    const generati = cartelleGenerate.flatMap((cartella) => elencaFile(`adapters/${target}/${cartella}`))
    for (const percorso of generati) {
      if (!attesi.has(percorso)) {
        console.error(`EXTRA: ${percorso}`)
        problemi++
      }
    }
  } else {
    for (const cartella of ['skills', 'commands', 'agents', 'rules', 'lib']) {
      rmSync(join(radice, 'adapters', target, cartella), { recursive: true, force: true })
    }
    if (target === 'opencode') {
      for (const cartella of ['rules', 'lib']) {
        rmSync(join(radice, 'adapters', 'opencode', 'plugin', 'team-workflow', cartella), {
          recursive: true,
          force: true,
        })
      }
    }
    for (const [percorso, contenuto] of attesi) {
      const assoluto = join(radice, percorso)
      mkdirSync(dirname(assoluto), { recursive: true })
      writeFileSync(assoluto, contenuto, 'utf8')
    }
  }
}

if (soloControllo && problemi > 0) {
  console.error(`Adattatori non allineati al nucleo (${problemi} problemi). Esegui: node scripts/sincronizza-adattatori.mjs`)
  process.exit(1)
}
console.log(soloControllo ? 'Adattatori allineati al nucleo.' : 'Adattatori generati dal nucleo.')

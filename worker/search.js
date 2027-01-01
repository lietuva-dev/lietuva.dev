// Finds systems by words in English or Lithuanian, in the registry the build wrote to /mcp.json.

const MAX_QUERY = 200
const MAX_TERMS = 8
const MAX_RESULTS = 8
/** Lower case without diacritics: people type "imone" as often as "įmonė". */
const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/** Lithuanian endings change with the case ("įmonė", "įmonių"), so a longer word matches without its last letters. */
const stem = (w) => (w.length < 5 ? w : w.slice(0, Math.max(4, w.length - 2)))

export function termsOf(query) {
  const words = plain(query.slice(0, MAX_QUERY)).split(/[^\p{L}\p{N}]+/u)
  const stems = words.filter((w) => w.length > 1).map(stem)
  return [...new Set(stems)].slice(0, MAX_TERMS)
}

function score(system, terms) {
  const names = plain(`${system.name} ${system.title} ${system.domain} ${system.kind} ${system.lt?.kind ?? ''}`)
  const texts = [system.summary, system.description, ...system.tags, ...system.tools.map((t) => t.description)]
  const lt = system.lt ? [system.lt.seo, system.lt.summary, system.lt.description, ...system.lt.questions] : []
  const body = plain([...texts, ...lt].join(' '))
  const starts = (text, term) => new RegExp(`(^|[^\\p{L}\\p{N}])${term}`, 'u').test(text)
  return terms.reduce((sum, t) => sum + (starts(names, t) ? 5 : 0) + (starts(body, t) ? 2 : 0), 0)
}

/** The systems that hold the words, best first. */
export function find(systems, query) {
  const terms = termsOf(query)
  return systems
    .map((system) => ({ system, points: score(system, terms) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points || a.system.name.localeCompare(b.system.name))
    .slice(0, MAX_RESULTS)
    .map(({ system }) => system)
}

const howTo = (s) => (s.remote ? `Remote MCP server: ${s.remote}` : `Install: \`npx -y ${s.package}\``)

export const resultsMarkdown = (systems) =>
  systems.length
    ? systems
        .map(
          (s) => `## [${s.title}: ${s.kind}](${s.page})\n\n${s.description}\n\n${howTo(s)}\n\nMore: <${s.markdown}>\n`
        )
        .join('\n')
    : 'No system holds these words. The whole registry: https://lietuva.dev/index.md\n'

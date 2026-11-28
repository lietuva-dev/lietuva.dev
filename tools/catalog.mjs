// Reads the MCP catalog from the lietuva-mcp GitHub org. No dependencies.
import { readFile } from 'node:fs/promises'

export const ORG = 'lietuva-mcp'
export const SCOPE = '@lietuva-mcp/'

/** The tools table in a server README: rows like | `tool_name` | what it answers |. */
export function parseTools(readme) {
  const tools = []
  for (const line of readme.split('\n')) {
    const m = line.match(/^\|\s*`([a-z][a-z0-9_]*)`\s*\|\s*(.+?)\s*\|\s*$/)
    if (m) tools.push({ name: m[1], description: m[2] })
  }
  return tools
}

/** A tool description as runs of text and `code`, so a page shows code as code and never a bare backtick. */
export function codeSpans(text) {
  const spans = []
  let rest = text
  for (let m = rest.match(/`([^`]+)`/); m; m = rest.match(/`([^`]+)`/)) {
    if (m.index > 0) spans.push({ code: false, text: rest.slice(0, m.index) })
    spans.push({ code: true, text: m[1] })
    rest = rest.slice(m.index + m[0].length)
  }
  if (rest) spans.push({ code: false, text: rest })
  return spans
}

/** Install snippets per client, generated from the package name. */
export function installFor(name, pkg) {
  const json = (extra = {}) =>
    JSON.stringify({ mcpServers: { [name]: { command: 'npx', args: ['-y', pkg], ...extra } } }, null, 2)
  return {
    'Claude Code': `claude mcp add ${name} -- npx -y ${pkg}`,
    'Claude Desktop': json(),
    Cursor: `// ~/.cursor/mcp.json\n${json()}`,
    Codex: `codex mcp add ${name} -- npx -y ${pkg}`,
    Other: `npx -y ${pkg}   # a stdio MCP server`,
  }
}

/**
 * Turns one repository's files into a catalog entry, or a reason it is skipped.
 * `npmVersion` is the published version, or null when the package is not on npm.
 */
export function toEntry({ repo, pkg, readme, seed, npmVersion }) {
  if (repo.archived || repo.private) return { skip: 'archived or private' }
  if (!pkg?.name?.startsWith(SCOPE)) return { skip: `package.json name is not ${SCOPE}*` }
  const name = pkg.name.slice(SCOPE.length)
  const meta = pkg.lietuva ?? seed?.[name]
  if (!(repo.topics ?? []).includes('mcp-server') && !seed?.[name]) return { skip: 'no mcp-server topic' }
  if (!meta?.domain || !meta?.description) return { skip: 'no lietuva.domain / lietuva.description' }
  const tools = parseTools(readme ?? '')
  if (!tools.length) return { skip: 'README has no tools table' }
  return {
    entry: {
      name,
      package: pkg.name,
      version: npmVersion,
      published: Boolean(npmVersion),
      domain: meta.domain,
      description: meta.description,
      title: meta.title ?? seed?.[name]?.title ?? name,
      kind: meta.kind ?? seed?.[name]?.kind ?? meta.domain,
      summary: meta.summary ?? seed?.[name]?.summary ?? meta.description,
      tags: meta.tags ?? [],
      licence: pkg.license ?? null,
      dataLicence: meta.dataLicence ?? null,
      repo: repo.html_url,
      tools,
      install: installFor(name, pkg.name),
    },
  }
}

async function getJSON(url, headers = {}) {
  const r = await fetch(url, { headers: { 'user-agent': 'lietuva.dev-build', ...headers } })
  if (r.status === 404) return null
  if (!r.ok) throw new Error(`${url}: ${r.status}`)
  return r.json()
}
async function getText(url) {
  const r = await fetch(url, { headers: { 'user-agent': 'lietuva.dev-build' } })
  return r.ok ? r.text() : null
}

/** The whole catalog: published servers first, then by name. Logs every skipped repository. */
export async function loadCatalog({ seedPath, log = console.warn } = {}) {
  const seed = seedPath ? JSON.parse(await readFile(seedPath, 'utf8')) : {}
  const gh = process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}
  const repos = await getJSON(`https://api.github.com/orgs/${ORG}/repos?per_page=100&type=public`, gh)
  const out = []
  for (const repo of repos) {
    const raw = `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}`
    const pkgText = await getText(`${raw}/package.json`)
    const pkg = pkgText ? JSON.parse(pkgText) : null
    const readme = await getText(`${raw}/README.md`)
    let npmVersion = null
    if (pkg?.name?.startsWith(SCOPE)) {
      const reg = await getJSON(`https://registry.npmjs.org/${pkg.name.replace('/', '%2f')}`)
      npmVersion = reg?.['dist-tags']?.latest ?? null
    }
    const r = toEntry({ repo, pkg, readme, seed, npmVersion })
    if (r.skip) log(`skip ${repo.full_name}: ${r.skip}`)
    else {
      if (!r.entry.published) log(`note ${repo.full_name}: ${pkg.name} is not on npm; shown as coming soon`)
      out.push(r.entry)
    }
  }
  return out.sort((a, b) => Number(b.published) - Number(a.published) || a.name.localeCompare(b.name))
}

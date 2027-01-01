// The registry, read once per build from the lietuva-mcp GitHub org (see tools/catalog.mjs).
// CATALOG=path.json builds from a fixture instead, for offline builds and tests.

import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { type Entry, loadCatalog } from '#tools/catalog.mjs'

export type System = Entry & { icon: string }

// The build runs from the repository root; import.meta.url points into the build output instead.
const root = pathToFileURL(`${process.cwd()}/`)
let cached: Promise<System[]> | undefined

function iconFor(domain: string): string {
  for (const ext of ['svg', 'png', 'jpg']) {
    if (existsSync(new URL(`public/img/mcp/${domain}.${ext}`, root))) return `/img/mcp/${domain}.${ext}`
  }
  throw new Error(`No icon for ${domain}: add public/img/mcp/${domain}.svg, .png or .jpg`)
}

/** Reviewed servers by other people (data/community.json), shaped like our own. */
async function community(): Promise<Entry[]> {
  const file = JSON.parse(await readFile(new URL('data/community.json', root), 'utf8'))
  return file.servers.map((s: Omit<Entry, 'package' | 'version' | 'published' | 'install'>) => ({
    ...s,
    package: '',
    version: null,
    published: true,
    install: {},
  }))
}

async function load(): Promise<System[]> {
  const fixture = process.env.CATALOG
  const entries: Entry[] = fixture
    ? JSON.parse(await readFile(fixture, 'utf8'))
    : await loadCatalog({ seedPath: new URL('data/seed.json', root).pathname })
  if (!entries.length) throw new Error('catalog is empty: refusing to build a registry with no systems')
  entries.push(...(await community()))
  // Public registries lead: they are the mission. Then the rest, by title.
  const rank = (e: Entry) => (e.official ? 0 : e.author ? 2 : e.tags.includes('registry') ? 0 : 1)
  return entries
    .map((e) => ({ ...e, icon: iconFor(e.domain) }))
    .sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title))
}

export function getSystems(): Promise<System[]> {
  cached ??= load()
  return cached
}

/** What a person pastes to their AI, and what goes in an MCP client's config file. */
export function installText(s: Pick<System, 'name' | 'package' | 'remote'>, lang: 'en' | 'lt' = 'en') {
  const lt = lang === 'lt'
  if (s.remote) {
    return {
      ask: lt
        ? `Pridėk nuotolinį MCP serverį ${s.remote} prie mano MCP nustatymų pavadinimu „${s.name}“`
        : `Add the remote MCP server ${s.remote} to my MCP config as "${s.name}"`,
      config: `{
  "mcpServers": {
    "${s.name}": {
      "type": "http",
      "url": "${s.remote}"
    }
  }
}`,
    }
  }
  return {
    ask: lt
      ? `Įdiek ${s.name} MCP serverį iš lietuva.dev: npx -y ${s.package}`
      : `Install the ${s.name} MCP server from lietuva.dev: npx -y ${s.package}`,
    config: `{
  "mcpServers": {
    "${s.name}": {
      "command": "npx",
      "args": ["-y", "${s.package}"]
    }
  }
}`,
  }
}

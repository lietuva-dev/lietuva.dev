// The files an agent looks for under /.well-known: what it can use here, each described by its own standard.
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ON_WORKERS, SITE } from '#lib/site.ts'

const json = (value: unknown) => `${JSON.stringify(value, null, 2)}\n`
const SKILL = { name: 'use-lietuva-dev', path: '/.well-known/agent-skills/use-lietuva-dev/SKILL.md' }
const CARD = '/.well-known/mcp/server-card.json'

/** The skill as served; the build runs from the repository root. */
export const skill = () => readFile(join(process.cwd(), 'src/agent-skills/use-lietuva-dev.md'), 'utf8')

/** Agent Skills discovery 0.2.0, with the digest of the file served. */
export async function skillsIndex(): Promise<string> {
  const body = await skill()
  return json({
    $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
    skills: [
      {
        name: SKILL.name,
        type: 'skill-md',
        description: body.match(/^description: (.+)$/m)?.[1],
        url: SKILL.path,
        digest: `sha256:${createHash('sha256').update(body).digest('hex')}`,
      },
    ],
  })
}

/** The card of the registry's own MCP server, which worker/mcp.js answers at /mcp. */
export const serverCard = () =>
  json({
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    name: 'dev.lietuva/registry',
    version: '1.0.0',
    title: 'lietuva.dev registry',
    description: 'Find the MCP server for a Lithuanian registry or portal, and how to install it.',
    websiteUrl: SITE,
    remotes: [{ type: 'streamable-http', url: `${SITE}/mcp` }],
  })

const MCP_ENTRY = {
  identifier: 'urn:air:lietuva.dev:registry:mcp',
  displayName: 'lietuva.dev registry',
  type: 'application/mcp-server-card+json',
  url: `${SITE}${CARD}`,
  representativeQueries: [
    'which MCP server reads the Lithuanian company register',
    'patikrink įmonės skolas Sodrai ir VMI',
    'find Lithuanian legal acts with an AI agent',
  ],
}

/** The ARD manifest. */
export const aiCatalog = () =>
  json({
    specVersion: '0.9',
    host: { displayName: 'lietuva.dev', identifier: 'did:web:lietuva.dev' },
    entries: [
      ...(ON_WORKERS ? [MCP_ENTRY] : []),
      {
        identifier: `urn:air:lietuva.dev:${SKILL.name}:skill`,
        displayName: 'Use lietuva.dev',
        type: 'text/markdown',
        url: `${SITE}${SKILL.path}`,
        representativeQueries: ['install an MCP server for a Lithuanian portal', 'check a Lithuanian company'],
      },
    ],
  })

/** The RFC 9727 API catalog: the site's search, its registry file and its MCP server. */
export const apiCatalog = () => {
  const doc = [{ href: `${SITE}/AGENTS.md`, type: 'text/markdown' }]
  const hosted = [
    { anchor: `${SITE}/.well-known/search`, 'service-doc': doc },
    {
      anchor: `${SITE}/mcp`,
      'service-desc': [{ href: `${SITE}${CARD}`, type: 'application/mcp-server-card+json' }],
      'service-doc': doc,
    },
  ]
  return json({
    linkset: [{ anchor: `${SITE}/mcp.json`, 'service-doc': doc }, ...(ON_WORKERS ? hosted : [])],
  })
}

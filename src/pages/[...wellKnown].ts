// The files under /.well-known. A rest route, because Astro does not read a folder whose name starts with a dot.
import type { APIRoute } from 'astro'
import { aiCatalog, apiCatalog, serverCard, skill, skillsIndex } from '#lib/discovery.ts'
import { text } from '#lib/respond.ts'
import { ON_WORKERS } from '#lib/site.ts'

const FILES: Record<string, { body: () => string | Promise<string>; type: string }> = {
  'agent-skills/index.json': { body: skillsIndex, type: 'application/json' },
  'agent-skills/use-lietuva-dev/SKILL.md': { body: skill, type: 'text/markdown' },
  'ai-catalog.json': { body: aiCatalog, type: 'application/ai-catalog+json' },
  'api-catalog': { body: apiCatalog, type: 'application/linkset+json' },
  ...(ON_WORKERS && { 'mcp/server-card.json': { body: serverCard, type: 'application/mcp-server-card+json' } }),
}

export const getStaticPaths = () =>
  Object.keys(FILES).map((file) => ({ params: { wellKnown: `.well-known/${file}` }, props: { file } }))

export const GET: APIRoute<{ file: string }> = async ({ props }) => {
  const { body, type } = FILES[props.file]
  return text(await body(), type)
}

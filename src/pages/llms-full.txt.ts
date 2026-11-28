import { agentsMd, homeMarkdown, llmsTxt, systemMarkdown } from '#lib/agent-docs.ts'
import { getSystems } from '#lib/catalog.ts'
import { text } from '#lib/respond.ts'

export const GET = async () => {
  const systems = await getSystems()
  const parts = [llmsTxt(systems), homeMarkdown(systems), ...systems.map(systemMarkdown), agentsMd(systems)]
  return text(parts.join('\n\n---\n\n'), 'text/plain')
}

import { agentsMd } from '#lib/agent-docs.ts'
import { getSystems } from '#lib/catalog.ts'
import { text } from '#lib/respond.ts'

export const GET = async () => text(agentsMd(await getSystems()), 'text/markdown')

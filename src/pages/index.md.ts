import { homeMarkdown } from '#lib/agent-docs.ts'
import { getSystems } from '#lib/catalog.ts'
import { text } from '#lib/respond.ts'

export const GET = async () => text(homeMarkdown(await getSystems()), 'text/markdown')

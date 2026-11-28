import type { APIRoute } from 'astro'
import { systemMarkdown } from '#lib/agent-docs.ts'
import { getSystems, type System } from '#lib/catalog.ts'
import { text } from '#lib/respond.ts'

export async function getStaticPaths() {
  return (await getSystems()).map((system) => ({ params: { name: system.name }, props: { system } }))
}
export const GET: APIRoute<{ system: System }> = ({ props }) => text(systemMarkdown(props.system), 'text/markdown')

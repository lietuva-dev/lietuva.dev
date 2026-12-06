export interface Tool {
  name: string
  description: string
}
export interface Entry {
  name: string
  package: string
  version: string | null
  published: boolean
  domain: string
  description: string
  title: string
  kind: string
  summary: string
  tags: string[]
  licence: string | null
  dataLicence: string | null
  repo: string
  tools: Tool[]
  install: Record<string, string>
  /** Set for servers by other people: who made it, and its remote MCP URL when it runs as a service. */
  author?: string
  remote?: string
  /** Run by the state itself (author is the agency); repo is '' when its source is not public. */
  official?: boolean
}
export const ORG: string
export const SCOPE: string
export function parseTools(readme: string): Tool[]
export function codeSpans(text: string): { code: boolean; text: string }[]
export function installFor(name: string, pkg: string): Record<string, string>
export function loadCatalog(opts?: { seedPath?: string; log?: (m: string) => void }): Promise<Entry[]>

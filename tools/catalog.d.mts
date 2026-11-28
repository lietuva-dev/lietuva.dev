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
}
export const ORG: string
export const SCOPE: string
export function parseTools(readme: string): Tool[]
export function installFor(name: string, pkg: string): Record<string, string>
export function loadCatalog(opts?: { seedPath?: string; log?: (m: string) => void }): Promise<Entry[]>

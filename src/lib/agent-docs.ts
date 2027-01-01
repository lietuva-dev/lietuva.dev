// The Markdown and text that agents read: llms.txt, AGENTS.md, and a Markdown twin of every page.
import { installText, type System } from '#lib/catalog.ts'
import { ltText } from '#lib/i18n.ts'
import { CONTRIBUTING, DESCRIPTION, EMAIL, MISSION, ON_WORKERS, ORGS, REPO, SELAN, SITE, SUGGEST } from '#lib/site.ts'

const cell = (s: string) => s.replace(/\|/g, '\\|')
const npm = (pkg: string) => `https://www.npmjs.com/package/${pkg}`

/** Every link worth following, in one list: the site's files, the code, each server, and how to help. */
function links(systems: System[]): string {
  return `## Links

Site and agent files:
- Home: ${SITE}
- Home as Markdown: ${SITE}/index.md
- llms.txt: ${SITE}/llms.txt
- llms-full.txt: ${SITE}/llms-full.txt
- AGENTS.md: ${SITE}/AGENTS.md
- mcp.json: ${SITE}/mcp.json
- How to check a Lithuanian company: ${SITE}/check-a-company.md
${ON_WORKERS ? `- Search, in Markdown: ${SITE}/.well-known/search?q=company+debts\n- The registry as an MCP server: ${SITE}/mcp\n` : ''}- AI catalog: ${SITE}/.well-known/ai-catalog.json
- sitemap.xml: ${SITE}/sitemap.xml

Code:
- lietuva-mcp, the MCP servers: ${ORGS.mcp}
- lietuva-dev, this site: ${ORGS.dev}
- This site's repository: ${REPO}
- npm scope: https://www.npmjs.com/org/lietuva-mcp

Servers:
${systems
  .map(
    (s) =>
      `- ${s.title} (\`${s.name}\`): page ${SITE}/mcp/${s.name}, Markdown ${SITE}/mcp/${s.name}.md, ${s.repo ? `source ${s.repo}, ` : ''}${s.remote ? `remote ${s.remote}, by ${s.author}` : `npm ${npm(s.package)}`}${s.repo ? `, issues ${s.repo}/issues` : ''}`
  )
  .join('\n')}

Contribute:
- How to contribute: ${CONTRIBUTING}
- Suggest a system: ${SUGGEST}
- Issues: ${REPO}/issues
- E-mail: ${EMAIL}

Powered by Selan: ${SELAN}
`
}

export function systemMarkdown(s: System): string {
  const { ask, config } = installText(s)
  const install = s.published
    ? `## Install

Ask your AI:

> ${ask}

Or add it to your MCP client's config:

\`\`\`json
${config}
\`\`\`
`
    : '## Install\n\nNot on npm yet.\n'
  return `# ${s.title}

${s.description}

- What it is: ${s.kind}
${s.remote ? `- Runs at: ${s.domain}` : `- Site it reads: ${s.domain} (unofficial; not made or endorsed by ${s.domain})`}
${s.remote ? `- Remote MCP server: ${s.remote}\n- ${s.official ? `Run by: ${s.author} (official)` : `Made by: ${s.author} (community; listed after a review)`}` : `- Package: \`${s.package}\`${s.published ? ` (v${s.version})` : ' (not on npm yet)'}\n- npm: ${npm(s.package)}`}
${s.repo ? `- Source: ${s.repo}\n- Issues: ${s.repo}/issues\n` : ''}- In the registry: ${SITE}/mcp/${s.name}
- Licence: ${s.licence ?? (s.repo ? 'see repository' : 'not stated')}${s.dataLicence ? `; data: ${s.dataLicence}` : ''}

## Tools

| Tool | What it answers |
| --- | --- |
${s.tools.map((t) => `| \`${t.name}\` | ${cell(t.description)} |`).join('\n')}

${install}`
}

export function homeMarkdown(systems: System[]): string {
  return `# lietuva.dev

> Lithuanian systems, readable by AI. ${MISSION}

${DESCRIPTION}

Powered by [Selan](https://selan.ai). Every server is unofficial and not affiliated with the sites it reads.

## The registry

${systems.map((s) => `- [${s.title}](${SITE}/mcp/${s.name}.md): ${s.summary} (${s.remote ? `remote: ${s.remote}, by ${s.author}` : `\`npx -y ${s.package}\``})`).join('\n')}

## Contribute

Contributions are welcome. [Suggest a system](${SUGGEST}) or read [how to contribute](${CONTRIBUTING}).
Code: [lietuva-mcp](${ORGS.mcp}) (the servers) and [lietuva-dev](${ORGS.dev}) (this site). Write to [${EMAIL}](mailto:${EMAIL}).

## For agents

- [llms.txt](${SITE}/llms.txt), [llms-full.txt](${SITE}/llms-full.txt), [AGENTS.md](${SITE}/AGENTS.md), [mcp.json](${SITE}/mcp.json)
- Every page has a Markdown twin at its path plus \`.md\`.

${links(systems)}
`
}

export function llmsTxt(systems: System[]): string {
  const first = systems[0]
  return `# lietuva.dev

> Lithuanian systems, readable by AI: a registry of open-source MCP servers that let Claude, ChatGPT or any agent use Lithuanian portals and registries. Powered by Selan (https://selan.ai).

Every server is stdio, zero-dependency, run with \`npx\` on the user's machine, and politely rate-limited. They are unofficial and not affiliated with the sites they read.

Every path below is on \`${SITE}\`.

## Route families

- Home: \`/\`. The mission and the registry.
- Systems: \`/mcp/<name>\`. One page per system: what an AI can do with it, its tools, how to install it.

## Markdown twins

Every page has a Markdown twin at its path plus \`.md\` (\`${SITE}/mcp/${first.name}.md\`; the homepage's is \`${SITE}/index.md\`).

## The registry

${systems.map((s) => `- [${s.title}](${SITE}/mcp/${s.name}.md): ${s.description}`).join('\n')}

## Indexes

- [mcp.json](${SITE}/mcp.json): the registry for machines: name, package, domain, tools, install, repository
- [llms-full.txt](${SITE}/llms-full.txt): every page as Markdown, in one file
- [AGENTS.md](${SITE}/AGENTS.md): how an agent should use these servers, and how to add one
- [sitemap.xml](${SITE}/sitemap.xml): every page, for crawlers

${links(systems)}
`
}

export function agentsMd(systems: System[]): string {
  const first = systems[0]
  return `# AGENTS.md: lietuva.dev

lietuva.dev is a registry of open-source MCP servers for Lithuanian systems. This file is for an agent (or a person)
that wants to use them or add one.

## Use a server

1. Pick one from [mcp.json](${SITE}/mcp.json) or [llms.txt](${SITE}/llms.txt).
2. Install it as a stdio server: \`npx -y @lietuva-mcp/<name>\` (Node.js 22 or newer). Each system's page shows the
   config block, for example [${first.name}.md](${SITE}/mcp/${first.name}.md).
3. Call its tools. Answers carry their source; pass any data attribution on with what you use.

Be a good guest: every server paces itself and says who it is. Do not run many copies in parallel against one site,
and never use a server to log in to anything: they read only what an anonymous visitor or open data can.

## Add a server

Contributions are welcome. A repository appears on lietuva.dev at the next build after it qualifies. It must:

- live in the [lietuva-mcp](${ORGS.mcp}) GitHub org, public, with the topic \`mcp-server\`;
- have a \`package.json\` named \`@lietuva-mcp/<name>\` with a \`lietuva\` field:
  \`{ "domain": "example.lt", "title": "Example", "kind": "What it is", "summary": "One line.", "description": "One paragraph.", "tags": [], "dataLicence": null }\`;
- have a README with a tools table (\`| \\\`tool_name\\\` | what it answers |\`);
- be published on npm.

Suggest a system to cover in [${REPO.replace('https://', '')}/issues](${SUGGEST}), and see [CONTRIBUTING.md](${CONTRIBUTING}).

${links(systems)}
`
}

export function mcpJson(systems: System[]): string {
  const servers = systems.map(({ icon: _icon, ...s }) => ({
    ...s,
    lt: ltText(s.name),
    page: `${SITE}/mcp/${s.name}`,
    markdown: `${SITE}/mcp/${s.name}.md`,
  }))
  return `${JSON.stringify({ name: 'lietuva.dev', description: DESCRIPTION, servers }, null, 2)}\n`
}

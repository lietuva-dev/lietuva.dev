# AGENTS.md: lietuva.dev

lietuva.dev is a registry of open-source MCP servers for Lithuanian systems. This file is for an agent (or a person)
that wants to use them or add one.

## Use a server

1. Pick one from [mcp.json](https://lietuva.dev/mcp.json) or [llms.txt](https://lietuva.dev/llms.txt).
2. Install it as a stdio server: `npx -y @lietuva-mcp/<name>` (Node.js 22 or newer). Each system's page shows the
   config block, for example [jar.md](https://lietuva.dev/mcp/jar.md).
3. Call its tools. Answers carry their source; pass any data attribution on with what you use.

Be a good guest: every server paces itself and says who it is. Do not run many copies in parallel against one site,
and never use a server to log in to anything: they read only what an anonymous visitor or open data can.

## Add a server

Contributions are welcome. A repository appears on lietuva.dev at the next build after it qualifies. It must:

- live in the [lietuva-mcp](https://github.com/lietuva-mcp) GitHub org, public, with the topic `mcp-server`;
- have a `package.json` named `@lietuva-mcp/<name>` with a `lietuva` field:
  `{ "domain": "example.lt", "title": "Example", "kind": "What it is", "summary": "One line.", "description": "One paragraph.", "tags": [], "dataLicence": null }`;
- have a README with a tools table (`| \`tool_name\` | what it answers |`);
- be published on npm.

Suggest a system to cover in [github.com/lietuva-dev/lietuva.dev/issues](https://github.com/lietuva-dev/lietuva.dev/issues/new?template=suggest-a-system.yml), and see [CONTRIBUTING.md](https://github.com/lietuva-dev/lietuva.dev/blob/main/CONTRIBUTING.md).

## Links

Site and agent files:
- Home: https://lietuva.dev
- Home as Markdown: https://lietuva.dev/index.md
- llms.txt: https://lietuva.dev/llms.txt
- llms-full.txt: https://lietuva.dev/llms-full.txt
- AGENTS.md: https://lietuva.dev/AGENTS.md
- mcp.json: https://lietuva.dev/mcp.json
- sitemap.xml: https://lietuva.dev/sitemap.xml

Code:
- lietuva-mcp, the MCP servers: https://github.com/lietuva-mcp
- lietuva-dev, this site: https://github.com/lietuva-dev
- This site's repository: https://github.com/lietuva-dev/lietuva.dev
- npm scope: https://www.npmjs.com/org/lietuva-mcp

Servers:
- Registrų centras (`jar`): page https://lietuva.dev/mcp/jar, Markdown https://lietuva.dev/mcp/jar.md, source https://github.com/lietuva-mcp/jar, npm https://www.npmjs.com/package/@lietuva-mcp/jar, issues https://github.com/lietuva-mcp/jar/issues
- Autoplius.lt (`autoplius`): page https://lietuva.dev/mcp/autoplius, Markdown https://lietuva.dev/mcp/autoplius.md, source https://github.com/lietuva-mcp/autoplius, npm https://www.npmjs.com/package/@lietuva-mcp/autoplius, issues https://github.com/lietuva-mcp/autoplius/issues
- Senukai.lt (`senukai`): page https://lietuva.dev/mcp/senukai, Markdown https://lietuva.dev/mcp/senukai.md, source https://github.com/lietuva-mcp/senukai, npm https://www.npmjs.com/package/@lietuva-mcp/senukai, issues https://github.com/lietuva-mcp/senukai/issues
- Vinted (`vinted`): page https://lietuva.dev/mcp/vinted, Markdown https://lietuva.dev/mcp/vinted.md, source https://github.com/lietuva-mcp/vinted, npm https://www.npmjs.com/package/@lietuva-mcp/vinted, issues https://github.com/lietuva-mcp/vinted/issues
- Atviri teisės aktai (`lt-law`): page https://lietuva.dev/mcp/lt-law, Markdown https://lietuva.dev/mcp/lt-law.md, source https://github.com/marrgss/lt-law, remote https://atviri-teises-aktai.lt/mcp, by marrgss, issues https://github.com/marrgss/lt-law/issues

Contribute:
- How to contribute: https://github.com/lietuva-dev/lietuva.dev/blob/main/CONTRIBUTING.md
- Suggest a system: https://github.com/lietuva-dev/lietuva.dev/issues/new?template=suggest-a-system.yml
- Issues: https://github.com/lietuva-dev/lietuva.dev/issues

Powered by Selan: https://selan.ai


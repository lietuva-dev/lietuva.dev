# Contributing

Contributions are welcome. lietuva.dev makes Lithuanian portals and registries readable by AI, one system at a time,
and every part of it is open source.

There are two places to help:

- **[lietuva-mcp](https://github.com/lietuva-mcp)**: the MCP servers, one repository per system.
- **[lietuva-dev](https://github.com/lietuva-dev/lietuva.dev)**: this site, the registry that lists them.

## Suggest a system

[Open a suggestion](https://github.com/lietuva-dev/lietuva.dev/issues/new?template=suggest-a-system.yml): which
system, what an AI should be able to do with it, and how it can be read. That is enough; you don't need to build it.

## Build a server

Each server is a small stdio MCP server in TypeScript with no runtime dependencies. With Claude Code, the
[build-mcp-server skill](https://github.com/lietuva-mcp/skills) builds one from its template
(`claude plugin marketplace add lietuva-mcp/skills`); by hand, start from an existing one, such as
[jar](https://github.com/lietuva-mcp/jar). Either way, keep to what they share:

- **Read only what anyone can.** Open data, public APIs, or what an anonymous visitor sees. Never log in, never
  bypass a limit, and say who you are in the `User-Agent`.
- **Be a good guest.** Pace requests and cache what doesn't change. One person's AI should never feel like load.
- **Answer with sources.** Every answer says where it came from, and passes on the data's licence.
- **Unofficial, and say so.** No server is made or endorsed by the site it reads.

To appear on lietuva.dev, a repository must live in the lietuva-mcp organization, be public with the topic
`mcp-server`, be published to npm as `@lietuva-mcp/<name>`, have a tools table in its README
(`` | `tool_name` | what it answers | ``), and have a `lietuva` field in its `package.json`:

```json
{
  "lietuva": {
    "domain": "example.lt",
    "title": "Example",
    "kind": "What it is, in a few words",
    "summary": "One line for the registry card.",
    "description": "One paragraph for the system's page.",
    "tags": ["registry"],
    "dataLicence": null
  }
}
```

Ask in an issue here to get a repository in the organization.

## Work on this site

```sh
npm install
npm run dev      # http://localhost:4321
npm run lint     # Biome: format, lint, complexity and size limits
npm run check    # types
npm test
npm run build    # static site in dist/
npm run qa       # Chrome at four widths: overflow, console errors, small targets, the install dialog
```

The site is Astro with CSS Modules: one component per file in `src/components`, each with its own
`.module.css`. Cross-directory imports use `#` paths (`#components/Header.astro`, `#lib/site.ts`); they're declared
in `package.json` `imports`. The registry is read from the lietuva-mcp organization at build time; set
`CATALOG=path/to/fixture.json` to build offline.

Keep pull requests small and say what changed for a visitor. Copy is plain English, sentence case.

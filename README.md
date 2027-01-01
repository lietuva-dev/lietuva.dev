# lietuva.dev

Lithuanian systems, readable by AI. We're connecting the country's portals and registries into one modern
registry, so the state, businesses and people can modernize faster.

The site lists the open-source MCP servers in [lietuva-mcp](https://github.com/lietuva-mcp). Powered by
[Selan](https://selan.ai). Contributions are welcome: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Develop

```sh
npm install
npm run dev       # http://localhost:4321
npm run lint      # Biome: format, lint, complexity and file-size limits
npm run check     # TypeScript
npm test          # catalog parser and Worker
npm run build     # static site in dist/; reads the registry from the lietuva-mcp org (GitHub API + npm)
npm run preview   # serve dist/ at http://localhost:4321
npm run qa        # Chrome at 1440/1024/768/390: overflow, console errors, tap targets, the install dialog
npm run health    # asks every published server one real question
```

`CATALOG=fixture.json npm run build` builds from a saved catalog instead of the network.

## Layout

- `src/components/`: one Astro component per file, each with its own `.module.css`.
- `src/scripts/map/`: the hero's 3D map of Lithuania (geometry, drawing, the loop and events).
- `src/lib/`: site facts, the registry loader, and the agent files' Markdown.
- `src/pages/`: the home page, one page per system, and the agent files: `llms.txt`, `llms-full.txt`,
  `AGENTS.md`, `mcp.json`, a `.md` twin of every page, `sitemap.xml`, `robots.txt`.
- `src/data/lt.json`: each system's Lithuanian text, for its page under `/lt`. A system without one is shown in
  English only, so add an entry when a server joins.
- `tools/health.mjs`: run every morning by `.github/workflows/health.yml`, which opens an issue when a server stops
  answering and closes it when all of them answer again. Many sites, the state's open-data API among them, turn
  GitHub's addresses away, so it sees only that those servers start; `npm run health` at home asks them for real.
- `tools/catalog.mjs`: reads the lietuva-mcp org; `data/seed.json` fills in until each server has its own
  `lietuva` field.
- `worker/`: the Cloudflare Worker in front of `dist/`: Markdown for `Accept: text/markdown`, `Link` headers,
  `/.well-known/search`, and the registry as an MCP server at `POST /mcp`.
- `src/lib/discovery.ts`: the files under `/.well-known` that agents look for, and `src/agent-skills/` the skill.

Cross-directory imports use `#` paths (`#components/Header.astro`, `#lib/site.ts`), declared in `package.json`.

## Hosting

Cloudflare Workers, in Selan's account, deployed by `.github/workflows/deploy.yml` on every push to main, daily, and on
`repository_dispatch: mcp-updated`. It needs the repository secret `CLOUDFLARE_API_TOKEN`. By hand:
`npm run deploy:worker`, after `npx wrangler login`.

## Visits

Counted with Cloudflare Web Analytics, which sets no cookies. Its public token is in `src/lib/site.ts`.

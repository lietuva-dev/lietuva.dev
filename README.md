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
```

`CATALOG=fixture.json npm run build` builds from a saved catalog instead of the network.

## Layout

- `src/components/`: one Astro component per file, each with its own `.module.css`.
- `src/scripts/map/`: the hero's 3D map of Lithuania (geometry, drawing, the loop and events).
- `src/lib/`: site facts, the registry loader, and the agent files' Markdown.
- `src/pages/`: the home page, one page per system, and the agent files: `llms.txt`, `llms-full.txt`,
  `AGENTS.md`, `mcp.json`, a `.md` twin of every page, `sitemap.xml`, `robots.txt`.
- `tools/catalog.mjs`: reads the lietuva-mcp org; `data/seed.json` fills in until each server has its own
  `lietuva` field.
- `worker/`: a Cloudflare Worker for `Accept: text/markdown` and `Link` headers, for when the site moves to
  Workers.

Cross-directory imports use `#` paths (`#components/Header.astro`, `#lib/site.ts`), declared in `package.json`.

## Hosting

GitHub Pages from the `gh-pages` branch, with `CNAME` and `.nojekyll` from `public/`. The workflow in
`docs/ci/pages.yml` builds daily and on `repository_dispatch: mcp-updated`; it moves to `.github/workflows/` once a
token with the `workflow` scope can push it.

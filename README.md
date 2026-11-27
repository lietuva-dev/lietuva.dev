# lietuva.dev

Modernizing Lithuania. Every portal and registry, open to AI.

The site for [lietuva-mcp](https://github.com/lietuva-mcp): open-source MCP servers for Lithuanian systems. Supported by [Selan](https://selan.ai).

- `npm run build`: reads the catalog from the `lietuva-mcp` org (GitHub API + npm) and writes `dist/`.
- `npm test`: catalog parser and Worker tests.
- `npm run dev`: local preview with the Cloudflare Worker (Markdown negotiation, `Link` headers).
- `npm run qa -- <url>`: screenshots at 1440/1024/768/390 in both themes, control-size and overflow checks.

Hosting today: GitHub Pages (`.github/workflows/pages.yml`, daily and on `repository_dispatch: mcp-updated`).
Planned: Cloudflare Workers (`wrangler.jsonc`, `src/worker.js`) for `Accept: text/markdown` and `Link` headers.

Design: `docs/superpowers/specs/2026-11-27-lietuva-dev-design.md`, mockup `docs/design/mockup-home.html`.

# lietuva.dev — design

Date: 2026-11-27. Status: reviewed by a builder check; awaiting approval.

## Intent

lietuva.dev is where Selan publishes the open-source projects it builds for Lithuania. The first project is
**lietuva-mcp** (github.com/lietuva-mcp): MCP servers that let Claude, ChatGPT or any agent use Lithuanian portals and
registries. The mission, in the site's words: **"Modernizing Lithuania. Every portal and registry, open to AI."**

The site has three jobs:

1. **Show the mission** and make it feel real. The hero animation shows Lithuania's map, with AI hovering above it and
   live MCP calls going back and forth.
2. **Get one MCP server installed in ten seconds.** That means a catalog card, then a modal with the command for your
   client, then copy.
3. **Be fully agent-ready**, like selan.ai. An agent can read the whole site and the catalog without parsing HTML.

It is supported by Selan. The footer says so with the selan.ai lockup.

## Goals

- A professional, light-first landing page that matches the approved mockup (`docs/design/mockup-home.html`,
  "v10") pixel for pixel at desktop width, with a dark theme behind a toggle.
- A catalog that builds itself. A new repository in the `lietuva-mcp` org appears on the site without anyone
  writing site code.
- An agent-ready surface: `llms.txt`, `llms-full.txt`, `AGENTS.md`, a Markdown twin per page,
  `Accept: text/markdown` content negotiation, a `Link` header naming the twin, and a machine-readable catalog.

## Non-goals (for now)

- Meetups and events. They were cut from the mockup and come later.
- A Lithuanian-language version. The site is English only.
- Accounts, a backend, voting or a database. The "coming soon" and "your MCP" cards link to GitHub.
- Hosting MCP servers remotely. Every server is stdio, run with `npx` on the user's machine.

## Anti-goals (failure even if it "works")

- **Looking official.** Every server is unofficial. Cards and the modal say "unofficial", and the site never implies
  that Registrų centras, Autoplius, Senukai or Vinted made or endorse it.
- **Broken install commands.** A command on the site that fails on copy-paste is worse than no command.
- **A visitor's browser calling third parties.** No Google Fonts, no remote favicons, no GitHub avatars at view time.
  Everything is self-hosted. Analytics are out of scope.
- **Looking templated.** No rainbow gradients or generic SaaS hero. The brand is graphite, Geist, and the tricolour
  used sparingly as an accent.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Own zero-dependency Node build script plus Cloudflare Workers static assets with a tiny Worker | Full agent-ready surface (content negotiation, `Link` headers). The catalog regenerates from the GitHub API. A few hundred lines of our own build code. |
| B | GitHub Pages | Free and simplest, but no custom headers or content negotiation, so it would be only partly agent-ready. |
| C | Astro | Comfortable if the site grows into many pages, but many dependencies, and the agent files would be hand-built anyway. Overkill for one page plus a catalog. |

Reusing selan-website's build was ruled out. It is coupled to Selan's products, Cloud Run and GitLab.

## Decided

### Where it lives

- Code lives at **`github.com/lietuva-dev/lietuva.dev`**, a public repo in the existing `lietuva-dev` org. The MCP
  servers stay in `lietuva-mcp`.
- The site is hosted on **Cloudflare Workers with static assets** and served at `https://lietuva.dev`.

### Brand

- **Icon:** the "terminal window" mark (B4). It is a graphite tile with three window dots in flag order (yellow,
  green, red) and `>lt` drawn as paths, not text. Source: `brand/icon.svg` (rounded tile, used for the favicon and
  nav) and `brand/avatar.svg` (full-bleed square for GitHub). PNG renders sit beside them.
- **Type:** Geist for UI and Geist Mono for code, labels and the brand name. Both are self-hosted woff2 (OFL) with a
  latin-ext subset, because Lithuanian letters must render.
- **Colours** (light theme, the default):

  | Token | Value |
  |---|---|
  | ink (page) | `#FCFCFB` |
  | surface | `#FFFFFF` |
  | line | `#ECEDEF` |
  | line2 | `#DFE1E5` |
  | text | `#111318` |
  | dim | `#5B616E` |
  | faint | `#9097A3` |
  | flag yellow | `#E8A900` |
  | flag green | `#006A44` |
  | flag red | `#C1272D` |

  The dark theme uses the mockup's dark tokens: ink `#0d0f14`, surface `#14171d`, and the brighter flag colours
  `#FDB913`, `#1E9E5A` and `#E0393E`.
- **Theme:** light by default. The toggle stores the choice in `localStorage`, and there is no flash of the wrong
  theme on load.
- **Code blocks are light**, never black: white card, 1px border, a small mono caption bar.
- **Control sizes** come from one scale and nothing else:

  | Size | Height | Used for |
  |---|---|---|
  | md | 40px | hero buttons, hero command line |
  | sm | 32px | nav pill, icon buttons, GitHub button, modal buttons, modal close |
  | xs | 26px | Copy buttons |

  All controls use radius 8, 7 or 6 px by size and a 1px border. Copy sits aligned to the first line of its code.
- **Every control that looks clickable is a working link or button:** the `llms.txt` pill, each row of the agent
  list, "For agents (.md)" and the nav links.

### Page: `/` (layout as in the mockup)

1. **Nav:** icon and `lietuva.dev` in mono, then MCP, Projects and For agents. On the right are an `llms.txt` pill
   and a GitHub button.
2. **Hero, centred:**
   - Eyebrow: `OPEN SOURCE · MCP FOR LITHUANIA`.
   - H1: "Modernizing Lithuania." with a tricolour underline under "Lithuania", then "Every portal and registry, open
     to AI." in grey.
   - Below the H1: the lead, two buttons (Browse MCP servers, Contribute), and a one-line copyable
     `claude mcp add jar -- npx -y @lietuva-mcp/jar`.
3. **Stage animation**, full width under the hero. It is a canvas.
   - **The map:** Lithuania's real outline (geoBoundaries gbOpen LTU ADM0, simplified to about 300 m, Curonian Spit
     included). It is drawn as a tilted slab with depth and a soft flag-colour wash.
   - **Inside the map:** a mesh of points, clipped to the outline, plus ten city nodes with their names in
     Lithuanian.
   - **The AI orb:** it floats above the centre, has three rotating flag-colour rings, and casts a shadow on the map.
     Its label is "Claude · ChatGPT · any agent".
   - **Calls:** they rise from cities along curved beams to the orb, the orb flashes, the answer comes back down, and
     the city ripples green. Hovering a city fires a call from it.
   - **Call log:** "● live · MCP calls" shows the last four calls, such as `Kaunas → autoplius_search("Golf, under
     €5000") 240ms`. Calls use the real tool names from the catalog. The calls themselves are illustrative.
   - **Behaviour:** with `prefers-reduced-motion` the stage draws one still frame. The animation pauses when the
     canvas is off-screen or the tab is hidden.
4. **Catalog (`#mcp`):** a three-column grid of cards.
   - Each card shows the site's self-hosted favicon, the server name in mono, the domain on the right, a one-line
     description, and tags (`● live`, category).
   - Two dashed cards follow the servers: "coming soon" (sodra · vmi · regitra, linking to GitHub issues) and "your
     MCP" (linking to the contributing guide).
5. **Install modal**, opened by clicking a card:
   - It shows the favicon, name, domain and npm package, a description, and tool tags.
   - Tabs for Claude Code, Claude Desktop, Cursor, Codex and Other each show that client's command or JSON, with
     Copy.
   - The modal also has a note ("Needs Node.js 22 or newer"), a GitHub button, a "For agents (.md)" link, and
     "unofficial · politely rate-limited".
   - Esc and a backdrop click close it. Each server also has a deep link `/#mcp/<name>` that opens its modal.
6. **Built for agents:** a light code block showing `curl -H "Accept: text/markdown" lietuva.dev/mcp/jar`, beside a
   list of the agent files.
7. **Footer:** "lietuva.dev · open source · MIT", a "Supported by [selan.ai lockup]" pill (ink lockup on light, white
   on dark, from selan-website `public/brand/lockup-*.svg`), and the agent file links. Map data attribution
   (geoBoundaries, CC BY 4.0) goes in the footer too.

### Catalog data (decided: the catalog builds itself from the server repos)

- **Which repos count as servers:** every public, non-archived repository in `lietuva-mcp` that has the GitHub topic
  `mcp-server`, whose `package.json` is named `@lietuva-mcp/<name>`, and whose package is published on npm. All of
  this is read at build time.
- **Metadata lives in each server repo.** Its `package.json` has a `lietuva` field:
  `{ "domain": "autoplius.lt", "description": "<one line, English>", "tags": ["listings"], "dataLicence": "<or null>" }`.
  The code licence comes from `package.json` `license`.
- **Tools and install line** are parsed from the server's README tools table and its `npx -y @lietuva-mcp/<name>`
  line.
- **Favicons** for each domain are fetched at build time into `dist/`, so the visitor's browser still only asks
  lietuva.dev. If the fetch fails, the card shows a monogram tile, not an error.
- **A repo missing anything above is skipped** with a warning in the build log, and the rest of the site deploys.
- **Per-client install snippets** are generated from the package name. Claude Code and Claude Desktop match the READMEs
  exactly. Cursor (`~/.cursor/mcp.json`) and Codex (`codex mcp add <name> -- npx -y <pkg>`) must be checked against
  those clients' current docs before launch.

### Agent-ready surface

| Path | What |
|---|---|
| `/llms.txt` | What lietuva.dev is, the route families, and links to every index (same shape as selan.ai's). |
| `/llms-full.txt` | Every page as Markdown, in one file. |
| `/AGENTS.md` | How an agent should use the site and the servers, and how to contribute a server. |
| `/<page>.md` and `/index.md` | Markdown twin of every page. |
| `/mcp/<name>` and `/mcp/<name>.md` | One page per server: description, tools, install per client, source, data licence. |
| `/mcp.json` | The catalog for machines: name, package, domain, description, tools, install commands, repo URL. |
| `/sitemap.xml`, `/robots.txt` | For crawlers. |

The Worker does two things:

- It serves the `.md` twin when a request for a page sends `Accept: text/markdown`.
- It adds `Link: </path.md>; rel="alternate"; type="text/markdown"` to every HTML response.

Everything else is static assets.

### Build and deploy

- `npm run build` writes `dist/`. Node 22 or later, no runtime dependencies.
- A GitHub Action deploys with `wrangler deploy`:
  - on every push to `main`;
  - on a daily schedule;
  - on a `repository_dispatch` sent by `lietuva-mcp` repos when they release, so new servers and tools appear the
    same day.
- Tests: `node --test` covers the README parser, the catalog validation, and the Worker's negotiation and headers.

### QA: pixel-perfect gate

Before launch, and in CI for screenshots:

- **Screenshots against the mockup.** Headless Chrome at 1440, 1024, 768 and 390 px wide, light and dark, compared
  with the mockup. At 1440 light, the hero, catalog and footer must match the mockup's spacing, type sizes and
  colours.
- **Mobile.** At 390 px nothing overflows horizontally. The stage scales so the whole map is visible, the grid
  becomes one column, and the modal fits the screen.
- **Controls audit.** A script measures every button, pill and input and fails on any size off the control scale.
- **Console and accessibility.** No console errors. The icon is checked at 16, 20, 32 and 40 px. Modal focus is
  trapped and restored. All controls work by keyboard. Text contrast meets WCAG AA.
- **Lighthouse.** Performance, Accessibility, Best Practices and SEO all at 95 or above.
- **Agent surface.** `curl` checks for every agent path, the `Accept: text/markdown` negotiation, and the `Link`
  header.
- **Install commands.** Every command shown is copy-pasted and run once in a clean shell.

### Changes outside this repo (decided)

- **Publish to npm before launch.** `@lietuva-mcp/jar` and `@lietuva-mcp/senukai` are not on npm yet (checked
  2026-11-27). `autoplius` and `vinted` are at 0.1.0. Launch waits for both.
- **A pull request to each `lietuva-mcp` server repo** (jar, autoplius, senukai, vinted):
  - adds the `lietuva` field to `package.json`;
  - adds the `mcp-server` topic;
  - adds a release workflow step that sends `repository_dispatch` (`mcp-updated`) to `lietuva-dev/lietuva.dev`.

  Tomas merges the PRs and adds one fine-grained GitHub token as an org secret in `lietuva-mcp`.
- **Cloudflare:** the site runs on **Selan's Cloudflare account**. `lietuva.dev` is moved onto it if it is not
  already there. Tomas creates the deploy API token, and it is stored as a repo secret with the account ID.
- **GitHub avatars:** upload `brand/avatar-512.png` to both orgs by hand, because GitHub has no API for it. Org
  descriptions and website URL were set on 2026-11-27.

## Calls made during review (marked as Claude's call; check while reading)

- **Nav links:** "MCP" goes to `#mcp`. "Projects" goes to `https://github.com/lietuva-dev` until there is a second
  project, and gets no page of its own yet. "For agents" goes to `#agents`.
- **No `/.well-known/mcp`.** The MCP server-card format is not settled, and these servers are stdio, not remote. The
  row is dropped from the agent list, and `/mcp.json` is the machine-readable catalog.
- **The pixel-perfect check is a report, not a deploy gate.** Screenshots run against a fixed fixture catalog, so new
  servers don't cause drift. Only the mockup's 1440 light view is held to a pixel match. The other widths and dark
  mode are checked for no overflow, no overlap, and legibility.
- **The theme toggle is an icon button in the nav**, at the right before GitHub, not the mockup's floating debug
  button.
- **Each server shows its licences** on `/mcp/<name>`: the code licence from `package.json` `license`, and the data
  licence from `lietuva.dataLicence` (for example jar's CC BY 4.0 attribution).
- **Scheduled and dispatch builds never fail on a single server.** A server that can't be shown is skipped with a
  warning in the build log. A push to `main` fails on the same problem, so a person sees it.

## Left to the builder

- File layout, the HTML templating approach, and how the canvas code is organised. Keep it plain and dependency-free.
- The exact Markdown wording of the agent files, following selan.ai's `llms.txt` as the model.
- The responsive behaviour between the breakpoints named above.
- Mesh density, packet timing and other animation constants, within the look of the mockup.
- The contents of `/mcp/<name>` pages beyond what is listed.

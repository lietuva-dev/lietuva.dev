// Builds dist/: the site, a Markdown twin per page, and the agent files. No dependencies.
// Usage: node tools/build.mjs [--catalog=fixture.json]   (STRICT=1 fails when a server is skipped)
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { loadCatalog } from './catalog.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const DIST = `${ROOT}dist/`;
const SITE = 'https://lietuva.dev';
const DESC =
  'Open-source MCP servers for Lithuanian systems. Install one in ten seconds, and Claude, ChatGPT or any agent can look up companies, cars, products and more.';
const ORG_SITE = 'https://github.com/lietuva-dev';
const REPO = 'https://github.com/lietuva-dev/lietuva.dev';

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const arg = process.argv.find((a) => a.startsWith('--catalog='));
const skipped = [];
const catalog = arg
  ? JSON.parse(await readFile(arg.slice(10), 'utf8'))
  : await loadCatalog({ seedPath: `${ROOT}data/seed.json`, log: (m) => { console.warn(m); if (m.startsWith('skip')) skipped.push(m); } });
if (!catalog.length) throw new Error('catalog is empty: refusing to build a site with no servers');
if (process.env.STRICT === '1' && skipped.length) throw new Error(`STRICT: ${skipped.length} repositories skipped`);

const hero = catalog.find((m) => m.published) ?? catalog[0];
const favicon = (m) => {
  for (const ext of ['png', 'jpg', 'svg']) if (existsSync(`${ROOT}public/img/mcp/${m.domain}.${ext}`)) return `/img/mcp/${m.domain}.${ext}`;
  return null;
};
const logo = (m) => {
  const f = favicon(m);
  return f
    ? `<div class="logo fav"><img src="${f}" alt="" width="24" height="24"></div>`
    : `<div class="logo">${esc(m.name.slice(0, 2).toUpperCase())}</div>`;
};
const ICON = (await readFile(`${ROOT}brand/icon.svg`, 'utf8'))
  .replace(/<svg[^>]*>/, '<svg width="30" height="30" viewBox="0 0 512 512" aria-hidden="true">');

// ---------- shared chrome ----------
function head({ title, description, path }) {
  const md = path === '/' ? '/index.md' : `${path}.md`;
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${SITE}${path}">
<link rel="alternate" type="text/markdown" href="${md}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/icon-512.png">
<link rel="preload" href="/fonts/geist.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/fonts/geist-mono.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/site.css">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${SITE}/og.png"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#FCFCFB">
</head>
<body class="light"><script>try{if(localStorage.getItem('theme')==='dark')document.body.classList.remove('light')}catch(e){}</script>
<a class="skip" href="#main">Skip to content</a>
<nav><div class="wrap">
  <a class="brand" href="/" aria-label="lietuva.dev home">${ICON}lietuva.dev</a>
  <div class="links"><a href="/#mcp">MCP</a><a href="${ORG_SITE}">Projects</a><a href="/#agents">For agents</a></div>
  <div class="right"><a class="pill" href="/llms.txt">llms.txt</a><button class="ib" id="theme" type="button" aria-label="Toggle dark theme"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button><a class="btn" href="${ORG_SITE}">GitHub</a></div>
</div></nav>
<main id="main">`;
}
const foot = `</main>
<footer><div class="wrap"><span>lietuva.dev · open source · <a href="${REPO}/blob/main/LICENSE">MIT</a></span>
<a class="sup" href="https://selan.ai"><span>Supported by</span><img class="lk-ink" src="/brand/lockup-ink.svg" alt="selan.ai" width="75" height="22"><img class="lk-white" src="/brand/lockup-white.svg" alt="selan.ai" width="75" height="22"></a>
<span><a href="/llms.txt">llms.txt</a> · <a href="/AGENTS.md">AGENTS.md</a> · <a href="${REPO}">GitHub</a></span></div>
<div class="wrap credit">Map: <a href="https://www.geoboundaries.org">geoBoundaries</a> (CC BY 4.0). Every server is unofficial and not affiliated with the sites it reads.</div></footer>
<script src="/site.js" defer></script>`;

// ---------- home ----------
const card = (m) => `<a class="card" data-mcp="${esc(m.name)}" href="/mcp/${esc(m.name)}"><div class="top">${logo(m)}<h3>${esc(m.name)}</h3><span class="dom">${esc(m.domain)}</span></div><p>${esc(m.description)}</p><div class="tags">${m.published ? '<span class="tag live">● live</span>' : '<span class="tag">npm · soon</span>'}${m.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></a>`;

const clientCatalog = catalog.map(({ name, package: p, published, domain, description, tools, install, repo }) => ({
  name, package: p, published, domain, description, tools: tools.map((t) => t.name), install, repo,
}));

const home = `${head({ title: 'lietuva.dev · MCP servers for Lithuania', description: DESC, path: '/' })}
<header class="hero"><div class="wrap hc">
  <div class="eyebrow">Open source · MCP for Lithuania</div>
  <h1>Modernizing <span class="mark">Lithuania</span>.<br><span class="u">Every portal and registry,<br>open to AI.</span></h1>
  <p class="lead">${esc(DESC)}</p>
  <div class="cta"><a class="btn pri" href="#mcp">Browse MCP servers →</a><a class="btn" href="/AGENTS.md#add-a-server">Contribute</a></div>
  <div class="one"><span class="p" aria-hidden="true">$</span><code>${esc(hero.install['Claude Code'])}</code><button type="button" data-copy="${esc(hero.install['Claude Code'])}">Copy</button></div>
</div>
<div class="stage" aria-hidden="true"><canvas id="net"></canvas></div>
</header>

<section id="mcp"><div class="wrap">
  <h2 data-eyebrow="Catalog">MCP servers</h2><p class="sub">Each one zero-dependency, stdio, and politely rate-limited.</p>
  <div class="grid">
    ${catalog.map(card).join('\n    ')}
    <a class="card soon" href="${REPO}/issues"><div class="top"><div class="logo">?</div><h3>sodra · vmi · regitra</h3></div><p>Next on the list. Vote or suggest one on GitHub.</p><div class="tags"><span class="tag">coming soon</span></div></a>
    <a class="card soon" href="/AGENTS.md#add-a-server"><div class="top"><div class="logo">+</div><h3>your MCP</h3></div><p>Built a server for a Lithuanian system? Bring it to the lietuva-mcp org.</p><div class="tags"><span class="tag">contribute</span></div></a>
  </div>
</div></section>

<section id="agents"><div class="wrap two">
  <div><h2 data-eyebrow="Agent-ready">Built for agents</h2><p class="sub">Not just for people. An agent finds everything it needs, without parsing HTML.</p>
    <div class="term"><div class="bar" data-label="An agent reads lietuva.dev"></div>
<pre><span class="p">$</span> curl -H "Accept: text/markdown" lietuva.dev/mcp/${esc(hero.name)}
<span class="c"># ${esc(hero.name)} — ${esc(hero.domain)}
# Install: ${esc(hero.install['Claude Code'])}
# Tools: ${esc(hero.tools.map((t) => t.name).join(', '))}</span></pre></div></div>
  <div class="list">
    <a class="li" href="/llms.txt"><code>/llms.txt</code><span>The whole site at a glance, for an agent</span></a>
    <a class="li" href="/AGENTS.md"><code>/AGENTS.md</code><span>How an agent should use lietuva.dev and contribute</span></a>
    <a class="li" href="/index.md"><code>*.md</code><span>Every page has a Markdown twin</span></a>
    <a class="li" href="/mcp.json"><code>/mcp.json</code><span>The catalog: name, install command, tools</span></a>
  </div>
</div></section>

<div class="mb" id="mb" hidden role="dialog" aria-modal="true" aria-labelledby="m-name"><div class="md">
 <div class="mh"><div class="logo fav" id="m-logo"></div><div><h3 id="m-name"></h3><small id="m-dom"></small></div><button class="mx" type="button" aria-label="Close">×</button></div>
 <div class="mdesc" id="m-desc"></div>
 <div class="tools" id="m-tools"></div>
 <div class="tabs" id="m-tabs" role="tablist"></div>
 <div class="code"><button class="cp" id="m-copy" type="button">Copy</button><pre id="m-code"></pre></div>
 <div class="mnote" id="m-note"></div>
 <div class="mf"><a class="btn pri" id="m-gh" target="_blank" rel="noopener">GitHub →</a><a class="btn" id="m-md">For agents (.md)</a><span class="muted">unofficial · politely rate-limited</span></div>
</div></div>
<script>window.CATALOG=${JSON.stringify(clientCatalog).replace(/</g, '\\u003c')}</script>
<script src="/stage.js" defer></script>
${foot}
</body></html>
`;

// ---------- one page per server ----------
function serverPage(m) {
  const tabs = Object.entries(m.install)
    .map(([k, v]) => `<h3>${esc(k)}</h3><div class="code static"><button class="cp" type="button" data-copy="${esc(v)}">Copy</button><pre>${esc(v)}</pre></div>`)
    .join('\n');
  return `${head({ title: `${m.name} · lietuva.dev`, description: m.description, path: `/mcp/${m.name}` })}
<section class="page"><div class="wrap narrow">
  <a class="back" href="/#mcp">← All MCP servers</a>
  <div class="ph">${logo(m)}<div><h1>${esc(m.name)}</h1><small>${esc(m.domain)} · ${esc(m.package)}${m.version ? ` · v${esc(m.version)}` : ''}</small></div></div>
  <p class="lead">${esc(m.description)}</p>
  <p class="unoff">Unofficial: not made or endorsed by ${esc(m.domain)}.${m.published ? '' : ' Not on npm yet.'}</p>
  <h2>Tools</h2>
  <table class="tt">${m.tools.map((t) => `<tr><td><code>${esc(t.name)}</code></td><td>${esc(t.description.replace(/`/g, ''))}</td></tr>`).join('')}</table>
  ${m.published ? `<h2>Install</h2><p class="sub">Needs Node.js 22 or newer.</p>\n${tabs}` : ''}
  <h2>Source and licences</h2>
  <p class="sub"><a href="${esc(m.repo)}">${esc(m.repo.replace('https://', ''))}</a> · code: ${esc(m.licence ?? 'see repository')}${m.dataLicence ? ` · data: ${esc(m.dataLicence)}` : ''}</p>
</div></section>
${foot}
</body></html>
`;
}

// ---------- Markdown ----------
const mdServer = (m) => `# ${m.name}

${m.description}

- Site it reads: ${m.domain} (unofficial; not made or endorsed by ${m.domain})
- Package: \`${m.package}\`${m.published ? ` (v${m.version})` : ' (not on npm yet)'}
- Source: ${m.repo}
- Licence: ${m.licence ?? 'see repository'}${m.dataLicence ? `; data: ${m.dataLicence}` : ''}

## Tools

| Tool | What it answers |
| --- | --- |
${m.tools.map((t) => `| \`${t.name}\` | ${t.description.replace(/\|/g, '\\|')} |`).join('\n')}
${m.published ? `
## Install

Needs Node.js 22 or newer.

${Object.entries(m.install).map(([k, v]) => `### ${k}\n\n\`\`\`${v.trim().startsWith('{') || v.startsWith('//') ? 'json' : 'sh'}\n${v}\n\`\`\``).join('\n\n')}
` : ''}`;

const mdHome = `# lietuva.dev

> Modernizing Lithuania. Every portal and registry, open to AI.

${DESC}

Supported by [Selan](https://selan.ai). Every server is unofficial and not affiliated with the sites it reads.

## MCP servers

${catalog.map((m) => `- [${m.name}](${SITE}/mcp/${m.name}.md): ${m.description} (${m.domain}; ${m.published ? `\`npx -y ${m.package}\`` : 'not on npm yet'})`).join('\n')}

## Quick start

\`\`\`sh
${hero.install['Claude Code']}
\`\`\`

## For agents

- [llms.txt](${SITE}/llms.txt) · [llms-full.txt](${SITE}/llms-full.txt) · [AGENTS.md](${SITE}/AGENTS.md) · [mcp.json](${SITE}/mcp.json)
- Every page has a Markdown twin at its path plus \`.md\`, also served for \`Accept: text/markdown\`.
`;

const llms = `# lietuva.dev

> Open-source MCP servers that let Claude, ChatGPT or any agent use Lithuanian portals and registries. Modernizing Lithuania: every portal and registry, open to AI. Supported by Selan (https://selan.ai).

Every server is stdio, zero-dependency, run with \`npx\` on the user's machine, and politely rate-limited. They are unofficial and not affiliated with the sites they read.

Every path below is on \`${SITE}\`.

## Route families

- Home: \`/\`. The mission and the catalog.
- MCP servers: \`/mcp/<name>\`. One page per server: what it does, its tools, how to install it in each client, licences.

## Markdown twins

Every page has a Markdown twin at its path plus \`.md\` (\`${SITE}/mcp/${hero.name}.md\`; the homepage's is \`${SITE}/index.md\`). A request for the page's own URL with \`Accept: text/markdown\` gets the same file, and every HTML page names its twin in a \`Link\` header.

## MCP servers

${catalog.map((m) => `- [${m.name}](${SITE}/mcp/${m.name}.md): ${m.description}`).join('\n')}

## Indexes

- [mcp.json](${SITE}/mcp.json): the catalog for machines: name, package, domain, tools, install commands, repository
- [llms-full.txt](${SITE}/llms-full.txt): every page as Markdown, in one file
- [AGENTS.md](${SITE}/AGENTS.md): how an agent should use these servers, and how to add one
- [sitemap.xml](${SITE}/sitemap.xml): every page, for crawlers
`;

const agents = `# AGENTS.md — lietuva.dev

lietuva.dev lists open-source MCP servers for Lithuanian systems. This file is for an agent (or a person) that wants
to use them or add one.

## Use a server

1. Pick one from [mcp.json](${SITE}/mcp.json) or [llms.txt](${SITE}/llms.txt).
2. Install it as a stdio server: \`npx -y @lietuva-mcp/<name>\` (Node.js 22 or newer). Per-client commands are on
   each server's page, for example [${hero.name}.md](${SITE}/mcp/${hero.name}.md).
3. Call its tools. Answers carry their source; pass any data attribution on with what you use.

Be a good guest: every server paces itself and says who it is. Do not run many copies in parallel against one site,
and never use a server to log in to anything: they read only what an anonymous visitor or open data can.

## Read this site

- \`${SITE}/<path>.md\` is the Markdown twin of any page, or send \`Accept: text/markdown\` to the page's URL.
- \`${SITE}/mcp.json\` is the whole catalog as JSON.

## Add a server

A repository appears on lietuva.dev by itself, the day after it qualifies. It must:

- live in the [lietuva-mcp](https://github.com/lietuva-mcp) GitHub org, public, with the topic \`mcp-server\`;
- have a \`package.json\` named \`@lietuva-mcp/<name>\` with a \`lietuva\` field:
  \`{ "domain": "example.lt", "description": "One line, in English.", "tags": ["registry"], "dataLicence": null }\`;
- have a README with a tools table (\`| \\\`tool_name\\\` | what it answers |\`) and the line \`npx -y @lietuva-mcp/<name>\`;
- be published on npm (until then it is listed as "coming soon").

Ask for a new repository, or suggest a system to cover, in [${REPO.replace('https://', '')}/issues](${REPO}/issues).
`;

// ---------- write ----------
await rm(DIST, { recursive: true, force: true });
await mkdir(`${DIST}mcp`, { recursive: true });
await cp(`${ROOT}public`, DIST, { recursive: true });
await cp(`${ROOT}src/site.css`, `${DIST}site.css`);
await cp(`${ROOT}src/site.js`, `${DIST}site.js`);
await cp(`${ROOT}src/stage.js`, `${DIST}stage.js`);
const pages = [['/', home, mdHome]];
for (const m of catalog) pages.push([`/mcp/${m.name}`, serverPage(m), mdServer(m)]);
for (const [path, html, md] of pages) {
  const base = path === '/' ? `${DIST}index` : `${DIST}${path.slice(1)}`;
  await writeFile(`${base}.html`, html);
  await writeFile(`${base}.md`, md);
}
await writeFile(`${DIST}llms.txt`, llms);
await writeFile(`${DIST}llms-full.txt`, [llms, mdHome, ...catalog.map(mdServer), agents].join('\n\n---\n\n'));
await writeFile(`${DIST}AGENTS.md`, agents);
await writeFile(
  `${DIST}mcp.json`,
  `${JSON.stringify({ name: 'lietuva.dev', description: DESC, servers: catalog.map(({ install, ...m }) => ({ ...m, page: `${SITE}/mcp/${m.name}`, markdown: `${SITE}/mcp/${m.name}.md`, install })) }, null, 2)}\n`,
);
const today = new Date().toISOString().slice(0, 10);
await writeFile(
  `${DIST}sitemap.xml`,
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(([p]) => `  <url><loc>${SITE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
);
await writeFile(`${DIST}robots.txt`, `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
await writeFile(
  `${DIST}404.html`,
  `${head({ title: 'Not found · lietuva.dev', description: DESC, path: '/404' })}<section class="page"><div class="wrap narrow"><h1>Not found</h1><p class="lead">That page is not here. <a href="/">Back to lietuva.dev</a></p></div></section>${foot}</body></html>`,
);
console.log(`built ${pages.length} pages, ${catalog.length} servers (${catalog.filter((m) => m.published).length} on npm) → dist/`);

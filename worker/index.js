// Serves dist/ (static assets) and makes the site agent-ready:
// - a page asked for with `Accept: text/markdown` gets its Markdown twin;
// - every HTML page names its twin, llms.txt and the catalogs in a `Link` header;
// - /.well-known/search finds a system by words, and POST /mcp is the registry as an MCP server;
// - the files for agents are sent with their own types, readable from any origin.
import { mcp } from '#worker/mcp.js'
import { find, resultsMarkdown, termsOf } from '#worker/search.js'

/** The Markdown twin's path for a page path, or null when the path is a file. The Lithuanian pages share the English twins. */
export function twinOf(pathname) {
  const p = pathname.replace(/\/$/, '').replace(/\.html$/, '')
  const page = p === '/lt/imones-patikrinimas' ? '/check-a-company' : p.replace(/^\/lt(?=\/|$)/, '')
  if (page === '' || page === '/index') return '/index.md'
  if (page.startsWith('/.well-known/') || /\.[a-z0-9]+$/i.test(page.split('/').pop())) return null
  return `${page}.md`
}

export function wantsMarkdown(accept) {
  if (!accept) return false
  const types = accept.split(',').map((t) => {
    const [type, ...params] = t.trim().split(';')
    const q = params.find((x) => x.trim().startsWith('q='))
    return { type: type.trim().toLowerCase(), q: q ? Number(q.split('=')[1]) : 1 }
  })
  const md = types.find((t) => t.type === 'text/markdown')
  const html = types.find((t) => t.type === 'text/html')
  return Boolean(md && md.q > 0 && (!html || md.q >= html.q))
}

const MARKDOWN = 'text/markdown; charset=utf-8'
const BY_PATH = {
  '/.well-known/ai-catalog.json': 'application/ai-catalog+json',
  '/.well-known/api-catalog': 'application/linkset+json; profile="https://www.rfc-editor.org/info/rfc9727"',
  '/.well-known/mcp/server-card.json': 'application/mcp-server-card+json',
}
const BY_EXTENSION = { md: MARKDOWN, txt: 'text/plain; charset=utf-8', json: 'application/json' }

const pageLinks = (twin) =>
  [
    `<${twin}>; rel="alternate"; type="text/markdown"`,
    '</llms.txt>; rel="describedby"; type="text/plain"',
    '</.well-known/api-catalog>; rel="api-catalog"',
    '</.well-known/ai-catalog.json>; rel="ai-catalog"',
  ].join(', ')

function withHeaders(res, extra) {
  const r = new Response(res.body, res)
  for (const [k, v] of Object.entries(extra)) r.headers.set(k, v)
  r.headers.set('x-content-type-options', 'nosniff')
  r.headers.set('strict-transport-security', 'max-age=31536000')
  return r
}

/** What the search and the MCP server read: files the build wrote. */
function siteOf(env, origin) {
  const asset = async (path) => {
    const res = await env.ASSETS.fetch(new Request(new URL(path, origin)))
    if (!res.ok) throw new Error(`${path} answered ${res.status}`)
    return res
  }
  return {
    systems: async () => (await (await asset('/mcp.json')).json()).servers,
    markdown: async (name) => (await asset(`/mcp/${name}.md`)).text(),
  }
}

async function search(url, site) {
  const query = url.searchParams.get('q') ?? ''
  const headers = { 'content-type': MARKDOWN, 'access-control-allow-origin': '*', 'x-robots-tag': 'noindex' }
  if (!termsOf(query).length) {
    const usage = `# Search\n\nAsk with words: \`${url.origin}/.well-known/search?q=company+debts\`.\n`
    return new Response(usage, { status: 400, headers })
  }
  const results = resultsMarkdown(find(await site.systems(), query))
  return new Response(`# Search results\n\n${results}`, {
    headers: { ...headers, 'cache-control': 'public, max-age=300' },
  })
}

async function page(request, env, url) {
  const twin = twinOf(url.pathname)
  if (twin && wantsMarkdown(request.headers.get('accept'))) {
    const md = await env.ASSETS.fetch(new Request(new URL(twin, url), request))
    if (md.ok) return withHeaders(md, { 'content-type': MARKDOWN, vary: 'Accept', link: pageLinks(twin) })
  }
  const res = await env.ASSETS.fetch(request)
  const type = BY_PATH[url.pathname] ?? BY_EXTENSION[url.pathname.split('.').pop()]
  if (type && res.ok) return withHeaders(res, { 'content-type': type, 'access-control-allow-origin': '*' })
  const html = (res.headers.get('content-type') || '').includes('text/html')
  if (twin && res.ok && html) return withHeaders(res, { link: pageLinks(twin), vary: 'Accept' })
  return withHeaders(res, {})
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.hostname === 'www.lietuva.dev') {
      url.hostname = 'lietuva.dev'
      return Response.redirect(url.toString(), 301)
    }
    const read = request.method === 'GET' || request.method === 'HEAD'
    // A person who opens /mcp in a browser is looking for the registry.
    if (url.pathname === '/mcp' && read && !/event-stream/.test(request.headers.get('accept') ?? ''))
      return Response.redirect(`${url.origin}/#registry`, 302)
    if (url.pathname === '/mcp') return mcp(request, siteOf(env, url.origin))
    if (url.pathname === '/.well-known/search' && read) return search(url, siteOf(env, url.origin))
    return page(request, env, url)
  },
}

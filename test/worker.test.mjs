import assert from 'node:assert/strict'
import { test } from 'node:test'
import worker, { twinOf, wantsMarkdown } from '#worker/index.js'

test('twinOf maps pages to their Markdown and leaves files alone', () => {
  assert.equal(twinOf('/'), '/index.md')
  assert.equal(twinOf('/mcp/jar'), '/mcp/jar.md')
  assert.equal(twinOf('/mcp/jar/'), '/mcp/jar.md')
  assert.equal(twinOf('/lt'), '/index.md')
  assert.equal(twinOf('/lt/mcp/jar'), '/mcp/jar.md')
  assert.equal(twinOf('/lt/imones-patikrinimas'), '/check-a-company.md')
  assert.equal(twinOf('/lt-law'), '/lt-law.md')
  assert.equal(twinOf('/.well-known/api-catalog'), null)
  assert.equal(twinOf('/llms.txt'), null)
  assert.equal(twinOf('/site.css'), null)
})
test('wantsMarkdown honours q-values', () => {
  assert.equal(wantsMarkdown('text/markdown'), true)
  assert.equal(wantsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8'), false)
  assert.equal(wantsMarkdown('text/html;q=0.5, text/markdown'), true)
  assert.equal(wantsMarkdown('text/markdown;q=0'), false)
  assert.equal(wantsMarkdown(undefined), false)
})

const system = (name, title, lt) => ({
  name,
  title,
  lt,
  domain: `${name}.lt`,
  kind: 'Kind',
  summary: '',
  description: `About ${title}.`,
  tags: [],
  tools: [],
  package: `@lietuva-mcp/${name}`,
  page: `https://lietuva.dev/mcp/${name}`,
  markdown: `https://lietuva.dev/mcp/${name}.md`,
})
const SYSTEMS = [
  system('jar', 'Company register', {
    seo: 'Įmonės paieška',
    kind: 'Registras',
    summary: '',
    description: '',
    questions: [],
  }),
  system('vinted', 'Vinted', null),
]
const files = {
  '/index.md': ['# home', 'text/markdown'],
  '/': ['<html>', 'text/html; charset=utf-8'],
  '/mcp/jar': ['<html>jar', 'text/html; charset=utf-8'],
  '/mcp/jar.md': ['# jar', 'text/markdown'],
  '/llms.txt': ['# llms', 'text/plain'],
  '/.well-known/api-catalog': ['{}', 'application/octet-stream'],
  '/mcp.json': [JSON.stringify({ servers: SYSTEMS }), 'application/json'],
}
const env = {
  ASSETS: {
    fetch: async (req) => {
      const f = files[new URL(req.url).pathname]
      return f
        ? new Response(f[0], { headers: { 'content-type': f[1] } })
        : new Response('nf', { status: 404, headers: { 'content-type': 'text/html' } })
    },
  },
}
const get = (path, accept) =>
  worker.fetch(new Request(`https://lietuva.dev${path}`, { headers: accept ? { accept } : {} }), env)

test('Accept: text/markdown gets the twin as UTF-8 Markdown', async () => {
  const r = await get('/mcp/jar', 'text/markdown')
  assert.equal(await r.text(), '# jar')
  assert.equal(r.headers.get('content-type'), 'text/markdown; charset=utf-8')
})
test('HTML pages name their twin in a Link header', async () => {
  const r = await get('/', 'text/html')
  assert.match(r.headers.get('link'), /^<\/index\.md>; rel="alternate"; type="text\/markdown", .*rel="api-catalog"/)
})
test('.txt is served as UTF-8 text with CORS', async () => {
  const r = await get('/llms.txt')
  assert.equal(r.headers.get('content-type'), 'text/plain; charset=utf-8')
  assert.equal(r.headers.get('access-control-allow-origin'), '*')
})
test('www redirects to the apex', async () => {
  const r = await worker.fetch(new Request('https://www.lietuva.dev/mcp/jar'), env)
  assert.equal(r.status, 301)
  assert.equal(r.headers.get('location'), 'https://lietuva.dev/mcp/jar')
})

test('search finds a system by an English word, and by a Lithuanian one in any case, typed without its letters', async () => {
  for (const q of ['company', 'įmonių', 'imones']) {
    const r = await get(`/.well-known/search?q=${encodeURIComponent(q)}`)
    assert.equal(r.headers.get('content-type'), 'text/markdown; charset=utf-8')
    const text = await r.text()
    assert.match(text, /^# Search results\n/)
    assert.match(text, /mcp\/jar/, q)
    assert.doesNotMatch(text, /vinted/, q)
  }
  assert.equal((await get('/.well-known/search')).status, 400)
  assert.match(await (await get('/.well-known/search?q=(.*')).text(), /^# Search\n/)
})
test('the catalog is sent with its own type', async () => {
  assert.match((await get('/.well-known/api-catalog')).headers.get('content-type'), /^application\/linkset\+json/)
})

const rpc = async (body, method = 'POST') =>
  worker.fetch(
    new Request('https://lietuva.dev/mcp', { method, body: typeof body === 'string' ? body : JSON.stringify(body) }),
    env
  )
const call = async (name, args) =>
  (await (await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } })).json()).result
test('POST /mcp is an MCP server: it starts, lists its tools and answers them', async () => {
  const init = { jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-06-18' } }
  const started = await (await rpc(init)).json()
  assert.equal(started.id, 0)
  assert.equal(started.result.protocolVersion, '2025-06-18')
  assert.equal((await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' })).status, 202)
  const { tools } = (await (await rpc({ jsonrpc: '2.0', id: 1, method: 'tools/list' })).json()).result
  assert.deepEqual(
    tools.map((t) => t.name),
    ['lietuva_find', 'lietuva_system']
  )
  assert.match((await call('lietuva_find', { query: 'company' })).content[0].text, /npx -y @lietuva-mcp\/jar/)
  assert.equal((await call('lietuva_system', { name: 'jar' })).content[0].text, '# jar')
  assert.equal((await call('lietuva_system', { name: '../index' })).isError, true)
  assert.equal((await call('lietuva_find', {})).isError, true)
})
test('POST /mcp refuses what is not a request, and a browser is sent to the registry', async () => {
  assert.equal((await rpc('nonsense')).status, 400)
  assert.equal((await rpc('[]')).status, 400)
  assert.equal((await (await rpc({ jsonrpc: '2.0', id: 1, method: 'nope' })).json()).error.code, -32601)
  assert.equal((await get('/mcp', 'text/html')).headers.get('location'), 'https://lietuva.dev/#registry')
  assert.equal((await get('/mcp', 'text/event-stream')).status, 405)
})

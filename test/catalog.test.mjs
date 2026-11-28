import assert from 'node:assert/strict'
import { test } from 'node:test'
import { codeSpans, installFor, parseTools, toEntry } from '#tools/catalog.mjs'

const README = `# x\n\n| Tool | What it answers |\n| --- | --- |\n| \`jar_search\` | Legal entities by name. |\n| \`jar_company\` | One entity by its code. |\n\nnpx -y @lietuva-mcp/jar\n`
const repo = { archived: false, private: false, topics: ['mcp-server'], html_url: 'https://github.com/lietuva-mcp/jar' }
const pkg = {
  name: '@lietuva-mcp/jar',
  license: 'MIT',
  lietuva: { domain: 'registrucentras.lt', description: 'Companies.' },
}

test('parseTools reads the tools table and skips the header', () => {
  assert.deepEqual(
    parseTools(README).map((t) => t.name),
    ['jar_search', 'jar_company']
  )
})
test('an entry needs the package scope, metadata and tools', () => {
  assert.equal(toEntry({ repo, pkg, readme: README, npmVersion: '0.1.0' }).entry.name, 'jar')
  assert.match(toEntry({ repo, pkg: { name: 'other' }, readme: README }).skip, /package.json name/)
  assert.match(toEntry({ repo, pkg: { ...pkg, lietuva: undefined }, readme: README }).skip, /lietuva.domain/)
  assert.match(toEntry({ repo, pkg, readme: '# no table' }).skip, /tools table/)
  assert.match(toEntry({ repo: { ...repo, archived: true }, pkg, readme: README }).skip, /archived/)
})
test('without the topic, only a seeded repo qualifies', () => {
  const r = { ...repo, topics: [] }
  assert.match(toEntry({ repo: r, pkg, readme: README }).skip, /topic/)
  assert.ok(toEntry({ repo: r, pkg, readme: README, seed: { jar: pkg.lietuva } }).entry)
})
test('package.json metadata wins over the seed', () => {
  const e = toEntry({ repo, pkg, readme: README, seed: { jar: { domain: 'x.lt', description: 'seed' } } }).entry
  assert.equal(e.domain, 'registrucentras.lt')
})
test('published follows npm', () => {
  assert.equal(toEntry({ repo, pkg, readme: README, npmVersion: null }).entry.published, false)
})
test('install snippets match the server READMEs for Claude Code and Desktop', () => {
  const i = installFor('jar', '@lietuva-mcp/jar')
  assert.equal(i['Claude Code'], 'claude mcp add jar -- npx -y @lietuva-mcp/jar')
  assert.deepEqual(JSON.parse(i['Claude Desktop']), {
    mcpServers: { jar: { command: 'npx', args: ['-y', '@lietuva-mcp/jar'] } },
  })
})

test('codeSpans splits a tool description into text and `code`', () => {
  assert.deepEqual(codeSpans('by its number (`3863/0009:0327`), or `issued_since`.'), [
    { code: false, text: 'by its number (' },
    { code: true, text: '3863/0009:0327' },
    { code: false, text: '), or ' },
    { code: true, text: 'issued_since' },
    { code: false, text: '.' },
  ])
})

test('codeSpans leaves an unpaired backtick as text', () => {
  assert.deepEqual(codeSpans('a ` alone'), [{ code: false, text: 'a ` alone' }])
})

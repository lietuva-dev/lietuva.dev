import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'

const texts = JSON.parse(await readFile(new URL('../src/data/lt.json', import.meta.url), 'utf8'))

test('every Lithuanian text is whole, and no two pages share a search title', () => {
  for (const [name, t] of Object.entries(texts)) {
    for (const key of ['seo', 'kind', 'summary', 'description']) assert.ok(t[key], `${name}.${key}`)
    assert.ok(t.questions.length >= 2, `${name}.questions`)
  }
  const titles = Object.values(texts).map((t) => t.seo)
  assert.equal(new Set(titles).size, titles.length)
})

import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ask, report, verdict } from '#tools/health.mjs'

const check = { tool: 'x_search', arguments: {} }
const fake = (body) => [process.execPath, '-e', body]
const ANSWERS = `require('readline').createInterface({input:process.stdin}).on('line',l=>{const m=JSON.parse(l);
  if(m.id===1)console.log(JSON.stringify({jsonrpc:'2.0',id:1,result:{}}));
  if(m.id===2)console.log(JSON.stringify({jsonrpc:'2.0',id:2,result:{content:[{type:'text',text:m.params.name}]}}))})`

test('a server that answers is ok, and is asked the tool named', async () => {
  const answer = await ask('x', check, fake(ANSWERS))
  assert.deepEqual(answer, { isError: false, text: 'x_search' })
  assert.equal(verdict(check, answer), 'ok')
})
test('a server that stops is a failure', async () => {
  const answer = await ask('x', check, fake('process.exit(3)'))
  assert.match(answer.text, /code 3/)
  assert.equal(verdict(check, answer), 'failed')
})
test('a refusal is expected only from a site known to turn clouds away', () => {
  const answer = { isError: true, text: 'the site answered HTTP 403' }
  assert.equal(verdict({ ...check, homeOnly: true }, answer), 'refused')
  assert.equal(verdict(check, answer), 'failed')
  assert.equal(verdict({ ...check, homeOnly: true }, { isError: true, text: 'timeout' }), 'failed')
})
test('a 500 from a site that turns clouds away is a refusal in the cloud, and a failure at home', () => {
  const answer = { isError: true, text: 'the API failed with HTTP 500 twice in a row' }
  assert.equal(verdict({ ...check, homeOnly: true }, answer, true), 'refused')
  assert.equal(verdict({ ...check, homeOnly: true }, answer, false), 'failed')
  assert.equal(verdict(check, answer, true), 'failed')
})
test('the report keeps a message inside its table cell', () => {
  const line = report([{ name: 'x', verdict: 'failed', seconds: '1.0', text: 'a | b\nc' }])
    .split('\n')
    .at(-1)
  assert.equal(line, '| x | failed | 1.0 s | a \\| b c |')
})

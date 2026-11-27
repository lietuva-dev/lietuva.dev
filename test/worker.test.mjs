import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker, { twinOf, wantsMarkdown } from '../src/worker.js';

test('twinOf maps pages to their Markdown and leaves files alone', () => {
  assert.equal(twinOf('/'), '/index.md');
  assert.equal(twinOf('/mcp/jar'), '/mcp/jar.md');
  assert.equal(twinOf('/mcp/jar/'), '/mcp/jar.md');
  assert.equal(twinOf('/llms.txt'), null);
  assert.equal(twinOf('/site.css'), null);
});
test('wantsMarkdown honours q-values', () => {
  assert.equal(wantsMarkdown('text/markdown'), true);
  assert.equal(wantsMarkdown('text/html,application/xhtml+xml,*/*;q=0.8'), false);
  assert.equal(wantsMarkdown('text/html;q=0.5, text/markdown'), true);
  assert.equal(wantsMarkdown('text/markdown;q=0'), false);
  assert.equal(wantsMarkdown(undefined), false);
});

const files = {
  '/index.md': ['# home', 'text/markdown'],
  '/': ['<html>', 'text/html; charset=utf-8'],
  '/mcp/jar': ['<html>jar', 'text/html; charset=utf-8'],
  '/mcp/jar.md': ['# jar', 'text/markdown'],
  '/llms.txt': ['# llms', 'text/plain'],
};
const env = {
  ASSETS: {
    fetch: async (req) => {
      const f = files[new URL(req.url).pathname];
      return f ? new Response(f[0], { headers: { 'content-type': f[1] } }) : new Response('nf', { status: 404, headers: { 'content-type': 'text/html' } });
    },
  },
};
const get = (path, accept) => worker.fetch(new Request(`https://lietuva.dev${path}`, { headers: accept ? { accept } : {} }), env);

test('Accept: text/markdown gets the twin as UTF-8 Markdown', async () => {
  const r = await get('/mcp/jar', 'text/markdown');
  assert.equal(await r.text(), '# jar');
  assert.equal(r.headers.get('content-type'), 'text/markdown; charset=utf-8');
});
test('HTML pages name their twin in a Link header', async () => {
  const r = await get('/', 'text/html');
  assert.equal(r.headers.get('link'), '</index.md>; rel="alternate"; type="text/markdown"');
});
test('.txt is served as UTF-8 text with CORS', async () => {
  const r = await get('/llms.txt');
  assert.equal(r.headers.get('content-type'), 'text/plain; charset=utf-8');
  assert.equal(r.headers.get('access-control-allow-origin'), '*');
});
test('www redirects to the apex', async () => {
  const r = await worker.fetch(new Request('https://www.lietuva.dev/mcp/jar'), env);
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), 'https://lietuva.dev/mcp/jar');
});

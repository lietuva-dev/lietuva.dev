// Serves dist/ (static assets) and makes the site agent-ready:
// - a page asked for with `Accept: text/markdown` gets its Markdown twin;
// - every HTML page names its twin in a `Link` header;
// - .md and .txt files are sent as UTF-8 text.

/** The Markdown twin's path for a page path, or null when the path is a file. */
export function twinOf(pathname) {
  if (pathname === '/' || pathname === '/index' || pathname === '/index.html') return '/index.md';
  const p = pathname.replace(/\/$/, '').replace(/\.html$/, '');
  if (/\.[a-z0-9]+$/i.test(p.split('/').pop())) return null;
  return `${p}.md`;
}

export function wantsMarkdown(accept) {
  if (!accept) return false;
  const types = accept.split(',').map((t) => {
    const [type, ...params] = t.trim().split(';');
    const q = params.find((x) => x.trim().startsWith('q='));
    return { type: type.trim().toLowerCase(), q: q ? Number(q.split('=')[1]) : 1 };
  });
  const md = types.find((t) => t.type === 'text/markdown');
  const html = types.find((t) => t.type === 'text/html');
  return Boolean(md && md.q > 0 && (!html || md.q >= html.q));
}

const TEXT = { md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8' };

function withHeaders(res, extra) {
  const r = new Response(res.body, res);
  for (const [k, v] of Object.entries(extra)) r.headers.set(k, v);
  r.headers.set('x-content-type-options', 'nosniff');
  return r;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'www.lietuva.dev') {
      url.hostname = 'lietuva.dev';
      return Response.redirect(url.toString(), 301);
    }
    const twin = twinOf(url.pathname);

    if (twin && wantsMarkdown(request.headers.get('accept'))) {
      const md = await env.ASSETS.fetch(new Request(new URL(twin, url), request));
      if (md.ok) return withHeaders(md, { 'content-type': TEXT.md, vary: 'Accept' });
    }

    const res = await env.ASSETS.fetch(request);
    const ext = url.pathname.split('.').pop();
    if (TEXT[ext] && res.ok) return withHeaders(res, { 'content-type': TEXT[ext], 'access-control-allow-origin': '*' });
    if (ext === 'json' && res.ok) return withHeaders(res, { 'access-control-allow-origin': '*' });
    if (twin && (res.headers.get('content-type') || '').includes('text/html')) {
      return withHeaders(res, { link: `<${twin}>; rel="alternate"; type="text/markdown"`, vary: 'Accept' });
    }
    return res;
  },
};

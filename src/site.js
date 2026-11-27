// Theme toggle, copy buttons and the install modal. The catalog is window.CATALOG, written by the build.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const CATALOG = window.CATALOG || [];
  const byName = Object.fromEntries(CATALOG.map((m) => [m.name, m]));

  // Theme: light by default; the choice is kept in localStorage (applied early by an inline script in <head>).
  $('#theme')?.addEventListener('click', () => {
    const light = document.body.classList.toggle('light');
    try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
  });

  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); } catch {}
    const was = btn.textContent;
    btn.textContent = 'Copied';
    setTimeout(() => { btn.textContent = was; }, 1300);
  }
  document.querySelectorAll('[data-copy]').forEach((b) =>
    b.addEventListener('click', () => copy(b.getAttribute('data-copy'), b)),
  );

  const mb = $('#mb');
  if (!mb) return;
  let cur = null, lastFocus = null, tab = 'Claude Code';

  function render() {
    const m = byName[cur];
    $('#m-logo').innerHTML = $(`[data-mcp="${cur}"] .logo`)?.innerHTML || '';
    $('#m-name').textContent = m.name;
    $('#m-dom').textContent = `${m.domain} · ${m.package}`;
    $('#m-desc').textContent = m.description;
    $('#m-tools').innerHTML = m.tools.map((t) => `<span class="tag">${t}</span>`).join('');
    const tabs = Object.keys(m.install);
    $('#m-tabs').innerHTML = tabs
      .map((k) => `<button role="tab" aria-selected="${k === tab}" class="${k === tab ? 'on' : ''}">${k}</button>`)
      .join('');
    $('#m-tabs').querySelectorAll('button').forEach((b) =>
      b.addEventListener('click', () => { tab = b.textContent; render(); }),
    );
    $('#m-code').textContent = m.published ? m.install[tab] : `Not on npm yet. Watch ${m.repo} for the first release.`;
    $('#m-copy').hidden = !m.published;
    $('#m-note').textContent = m.published ? 'Needs Node.js 22 or newer.' : 'Coming to npm soon.';
    $('#m-gh').href = m.repo;
    $('#m-md').href = `/mcp/${m.name}.md`;
  }
  function open(name, push = true) {
    if (!byName[name]) return;
    cur = name; tab = 'Claude Code'; lastFocus = document.activeElement;
    render();
    mb.classList.add('open');
    mb.removeAttribute('hidden');
    $('.mx', mb).focus();
    if (push) history.replaceState(null, '', `#mcp/${name}`);
  }
  function close() {
    mb.classList.remove('open');
    mb.setAttribute('hidden', '');
    if (location.hash.startsWith('#mcp/')) history.replaceState(null, '', '#mcp');
    lastFocus?.focus();
  }
  $('#m-copy').addEventListener('click', (e) => copy($('#m-code').textContent, e.currentTarget));
  $('.mx', mb).addEventListener('click', close);
  mb.addEventListener('click', (e) => { if (e.target === mb) close(); });
  addEventListener('keydown', (e) => {
    if (!mb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the modal
      const f = [...mb.querySelectorAll('button:not([hidden]),a[href]')].filter((x) => x.offsetParent);
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.querySelectorAll('[data-mcp]').forEach((a) =>
    a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey) return; // let a new tab open the server's own page
      e.preventDefault();
      open(a.dataset.mcp);
    }),
  );
  const h = location.hash.match(/^#mcp\/([\w-]+)$/);
  if (h) open(h[1], false);
})();

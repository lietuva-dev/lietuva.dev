// Visual and control QA against a running site, through Chrome's DevTools protocol. No dependencies.
// Usage: node tools/qa.mjs [base-url]   (default http://127.0.0.1:8788). Screenshots go to qa/.
// Fails (exit 1) on: a control off the size scale, horizontal overflow, a console error, a dead link or button.
import { spawn } from 'node:child_process';
import { mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';

const BASE = process.argv[2] ?? 'http://127.0.0.1:8788';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PAGES = ['/', '/mcp/autoplius', '/mcp/jar'];
const WIDTHS = [1440, 1024, 768, 390];
const SCALE = { md: 40, sm: 32, xs: 26 };

const profile = `${tmpdir()}/lietuva-qa-${process.pid}`;
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=9333', `--user-data-dir=${profile}`, ...(process.env.CHROME_ARGS ? process.env.CHROME_ARGS.split('|') : []), 'about:blank'], { stdio: 'ignore' });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  try { target = (await (await fetch('http://127.0.0.1:9333/json')).json()).find((t) => t.type === 'page'); } catch {}
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener('open', r));
let id = 0;
const pending = new Map();
const events = [];
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else events.push(m);
});
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expr) => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;

await send('Runtime.enable'); await send('Log.enable'); await send('Page.enable');
await mkdir('qa', { recursive: true });
const problems = [];

const PROBE = `(() => {
  const out = { controls: [], overflow: Math.max(document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll('body *')].filter((e) => e.offsetParent && !e.closest('pre,.tabs,.one')).map((e) => Math.round(e.getBoundingClientRect().right - innerWidth))), dead: [] };
  for (const e of document.querySelectorAll('.btn,.pill,.ib,.one,.one button,.cp,.mx')) {
    if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') continue;
    const r = e.getBoundingClientRect();
    out.controls.push({ cls: e.className, text: e.textContent.trim().slice(0, 24), h: Math.round(r.height) });
  }
  for (const a of document.querySelectorAll('a')) if (!a.getAttribute('href') && a.offsetParent) out.dead.push(a.outerHTML.slice(0, 80));
  for (const b of document.querySelectorAll('button')) if (b.offsetParent && !b.id && !b.dataset.copy && !b.closest('#mb,.one,.tabs') && !b.className.includes('cp')) out.dead.push(b.outerHTML.slice(0, 80));
  return out;
})()`;

for (const path of PAGES) for (const width of WIDTHS) for (const theme of ['light', 'dark']) {
  events.length = 0;
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
  await send('Page.navigate', { url: BASE + path });
  await sleep(1200);
  await evaluate(`localStorage.setItem('theme','${theme}'); document.body.classList.toggle('light', ${theme === 'light'}); document.fonts.ready.then(()=>1)`);
  await sleep(700);
  const p = await evaluate(PROBE);
  const tag = `${path === '/' ? 'home' : path.slice(1).replace('/', '-')}-${width}-${theme}`;
  const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true });
  await writeFile(`qa/${tag}.png`, Buffer.from(shot.result.data, 'base64'));
  if (p.overflow > 0) problems.push(`${tag}: page scrolls sideways by ${p.overflow}px`);
  for (const c of p.controls) {
    if (!Object.values(SCALE).includes(c.h)) problems.push(`${tag}: control "${c.text}" (${c.cls}) is ${c.h}px, off the 40/32/26 scale`);
  }
  for (const d of p.dead) problems.push(`${tag}: dead control ${d}`);
  for (const e of events) {
    if (e.method === 'Runtime.exceptionThrown') problems.push(`${tag}: JS error ${e.params.exceptionDetails.exception?.description?.split('\n')[0]}`);
    if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error') problems.push(`${tag}: console ${e.params.entry.text} ${e.params.entry.url ?? ''}`);
  }
}

// The install modal, on the home page at desktop and phone width.
for (const width of [1440, 390]) {
  await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 500 });
  await send('Page.navigate', { url: `${BASE}/#mcp/autoplius` });
  await sleep(1500);
  const p = await evaluate(PROBE);
  for (const c of p.controls) if (!Object.values(SCALE).includes(c.h)) problems.push(`modal-${width}: control "${c.text}" is ${c.h}px`);
  const fits = await evaluate(`(()=>{const r=document.querySelector('.md').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth})()`);
  if (!fits) problems.push(`modal-${width}: modal is wider than the screen`);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  await writeFile(`qa/modal-${width}.png`, Buffer.from(shot.result.data, 'base64'));
}

ws.close(); chrome.kill();
await sleep(500); await rm(profile, { recursive: true, force: true }).catch(() => {});
const unique = [...new Set(problems)];
console.log(unique.length ? unique.join('\n') : 'QA: no problems');
console.log(`screenshots: qa/ (${PAGES.length * WIDTHS.length * 2 + 2})`);
process.exit(unique.length ? 1 : 0);

// Visual and behaviour QA against a running build, through Chrome's DevTools protocol. No dependencies.
// Usage: node tools/qa.mjs [base-url]   (default http://localhost:4321, from npm run preview). Screenshots go to qa/.
// Fails (exit 1) on: sideways scrolling, a console error, a tap target under 24px, an install dialog that
// overflows the screen or doesn't close on Escape.
import { spawn } from 'node:child_process'
import { mkdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'

const BASE = (process.argv[2] ?? 'http://localhost:4321').replace(/\/$/, '')
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const PAGES = ['/', '/mcp/jar', '/lt', '/lt/mcp/jar', '/lt/imones-patikrinimas']
const WIDTHS = [1440, 1024, 768, 390]
const PORT = 9333
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const PROBE = `(() => {
  const overflow = document.documentElement.scrollWidth - innerWidth
  const small = [...document.querySelectorAll('a,button')]
    .filter((e) => e.offsetParent && !e.closest('p'))
    .map((e) => [e.textContent.trim().slice(0, 24), Math.round(e.getBoundingClientRect().height)])
    .filter(([, h]) => h < 24)
  return { overflow, small }
})()`
const DIALOG = `(() => {
  const d = document.querySelector('dialog[open]')
  if (!d) return { open: false }
  const b = d.getBoundingClientRect()
  return { open: true, fits: b.left >= 0 && b.right <= innerWidth && b.top >= 0 && b.bottom <= innerHeight && d.scrollWidth <= d.clientWidth }
})()`

async function connect() {
  const profile = `${tmpdir()}/lietuva-qa-${process.pid}`
  const args = ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`]
  const chrome = spawn(CHROME, [...args, 'about:blank'], { stdio: 'ignore' })
  let target
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200)
    try {
      target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page')
    } catch {}
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  const pending = new Map()
  const events = []
  let id = 0
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m)
      pending.delete(m.id)
    } else events.push(m)
  })
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id
      pending.set(i, r)
      ws.send(JSON.stringify({ id: i, method, params }))
    })
  const close = async () => {
    ws.close()
    chrome.kill()
    await sleep(300)
    await rm(profile, { recursive: true, force: true }).catch(() => {})
  }
  return { send, events, close }
}

async function shoot(cdp, name) {
  const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
  await writeFile(`qa/${name}.png`, Buffer.from(shot.result.data, 'base64'))
}

async function checkDialog(cdp, tag, evaluate) {
  const opened = await evaluate(
    `(() => { const c = document.querySelector('[data-install]'); c?.click(); return !!c })()`
  )
  if (!opened) return []
  await sleep(500)
  const problems = []
  const d = await evaluate(DIALOG)
  if (!d.open) problems.push(`${tag}: a registry card did not open its install dialog`)
  else if (!d.fits) problems.push(`${tag}: the install dialog overflows the screen`)
  await shoot(cdp, `${tag}-dialog`)
  await cdp.send('Input.dispatchKeyEvent', {
    type: 'keyDown',
    key: 'Escape',
    code: 'Escape',
    windowsVirtualKeyCode: 27,
  })
  await sleep(400)
  if ((await evaluate(DIALOG)).open) problems.push(`${tag}: Escape did not close the install dialog`)
  return problems
}

function errors(events, tag) {
  const out = []
  for (const e of events) {
    if (e.method === 'Runtime.exceptionThrown')
      out.push(`${tag}: JS error ${e.params.exceptionDetails.exception?.description?.split('\n')[0]}`)
    // The visit counter is blocked by many ad blockers, and the page does not need it.
    const counter = e.params.entry?.url?.startsWith('https://static.cloudflareinsights.com/')
    if (e.method === 'Log.entryAdded' && e.params.entry.level === 'error' && !counter)
      out.push(`${tag}: console ${e.params.entry.text} ${e.params.entry.url ?? ''}`)
  }
  return out
}

async function checkPage(cdp, { path, width }) {
  const evaluate = async (expression) =>
    (await cdp.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value
  const tag = `${path === '/' ? 'home' : path.slice(1).replaceAll('/', '-')}-${width}`
  cdp.events.length = 0
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: 900,
    deviceScaleFactor: 1,
    mobile: width < 500,
  })
  await cdp.send('Page.navigate', { url: BASE + path })
  await sleep(3200)
  const problems = []
  const p = await evaluate(PROBE)
  if (p.overflow > 0) problems.push(`${tag}: page scrolls sideways by ${p.overflow}px`)
  for (const [text, h] of p.small) problems.push(`${tag}: "${text}" is ${h}px tall, under 24px`)
  await shoot(cdp, tag)
  await evaluate('scrollTo(0, document.body.scrollHeight)')
  await sleep(700)
  await shoot(cdp, `${tag}-end`)
  problems.push(...(await checkDialog(cdp, tag, evaluate)), ...errors(cdp.events, tag))
  return problems
}

const cdp = await connect()
await cdp.send('Runtime.enable')
await cdp.send('Log.enable')
await cdp.send('Page.enable')
await mkdir('qa', { recursive: true })
const problems = []
for (const path of PAGES) for (const width of WIDTHS) problems.push(...(await checkPage(cdp, { path, width })))
await cdp.close()
const unique = [...new Set(problems)]
console.log(unique.length ? unique.join('\n') : 'QA: no problems')
console.log(`screenshots: qa/`)
process.exit(unique.length ? 1 : 0)

// Asks every published server one real question, the way a person's AI would: npx, then one tool call over stdio.
// Usage: node tools/health.mjs [name...]   Writes a Markdown report to stdout; exits 1 when a server fails.
import { spawn } from 'node:child_process'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'

const TIMEOUT_MS = 70_000
const AT_ONCE = 5

/**
 * ok, refused (a site that is known to turn cloud addresses away did so) or failed. The state's open-data API turns them
 * away with a 500, so in the cloud a 500 from a site marked `homeOnly` is a refusal; anywhere else it is a failure.
 */
export function verdict(check, answer, cloud = Boolean(process.env.GITHUB_ACTIONS)) {
  if (!answer.isError) return 'ok'
  const refused =
    /HTTP 4(03|29)|refus|turn(s|ed) away|bot check|challenge/i.test(answer.text) ||
    (cloud && /HTTP 500/.test(answer.text))
  return check.homeOnly && refused ? 'refused' : 'failed'
}

export function report(results) {
  const cell = (s) => s.replace(/\s+/g, ' ').replaceAll('|', '\\|').slice(0, 200)
  const rows = results.map(
    (r) => `| ${r.name} | ${r.verdict} | ${r.seconds} s | ${r.verdict === 'ok' ? '' : cell(r.text)} |`
  )
  return ['| Server | Result | Time | What it said |', '| --- | --- | --- | --- |', ...rows].join('\n')
}

/** Runs one server and resolves with its answer; a crash, a protocol error or silence is an error answer. */
export function ask(name, check, command = ['npx', '-y', `@lietuva-mcp/${name}`]) {
  return new Promise((resolve) => {
    const child = spawn(command[0], command.slice(1), { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'ignore'] })
    const finish = (isError, text) => {
      clearTimeout(timer)
      child.kill()
      resolve({ isError, text })
    }
    const timer = setTimeout(() => finish(true, `no answer in ${TIMEOUT_MS / 1000} s`), TIMEOUT_MS)
    const send = (message) => child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
    child.on('error', (e) => finish(true, e.message))
    child.on('exit', (code) => finish(true, `the server stopped with code ${code}`))
    child.stdin.on('error', () => {})
    createInterface({ input: child.stdout }).on('line', (line) => {
      const message = JSON.parse(line)
      if (message.error) finish(true, message.error.message)
      else if (message.id === 1) {
        send({ method: 'notifications/initialized' })
        send({ id: 2, method: 'tools/call', params: { name: check.tool, arguments: check.arguments } })
      } else if (message.id === 2) {
        finish(Boolean(message.result.isError), message.result.content?.[0]?.text ?? '')
      }
    })
    const clientInfo = { name: 'lietuva.dev-health', version: '1.0.0' }
    send({ id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo } })
  })
}

async function checkOne(name, check) {
  const started = performance.now()
  const answer = await ask(name, check)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  return { name, text: answer.text, verdict: verdict(check, answer), seconds }
}

async function main(only) {
  const { _comment, ...checks } = JSON.parse(await readFile(new URL('health-checks.json', import.meta.url), 'utf8'))
  const queue = Object.entries(checks).filter(([name]) => !only.length || only.includes(name))
  const results = []
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) results.push(await checkOne(...next))
  }
  await Promise.all(Array.from({ length: AT_ONCE }, worker))
  results.sort((a, b) => a.name.localeCompare(b.name))
  console.log(report(results))
  if (results.some((r) => r.verdict === 'failed')) process.exitCode = 1
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main(process.argv.slice(2))

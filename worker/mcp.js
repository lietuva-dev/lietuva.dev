// The registry as an MCP server at POST /mcp: stateless streamable HTTP, read-only, no sign-in.
import { find, resultsMarkdown } from '#worker/search.js'

const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26']
const MAX_BODY = 16_384
const READ_ONLY = { readOnlyHint: true, openWorldHint: false }

const TOOLS = [
  {
    name: 'lietuva_find',
    title: 'Find a Lithuanian system',
    description:
      'Find the MCP servers that read a Lithuanian registry or portal, by words in English or Lithuanian: company debts, statybos leidimas, used cars. Answers what each one does and how to install it.',
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'A few words', minLength: 2, maxLength: 200 } },
      required: ['query'],
    },
    annotations: READ_ONLY,
  },
  {
    name: 'lietuva_system',
    title: 'Read one system',
    description:
      "One system's page by its name, such as jar or vmi: its tools, its config block for an MCP client, its source and its data's licence.",
    inputSchema: {
      type: 'object',
      properties: { name: { type: 'string', description: 'The name lietuva_find gives', pattern: '^[a-z0-9-]+$' } },
      required: ['name'],
    },
    annotations: READ_ONLY,
  },
]

const content = (text, isError = false) => ({ content: [{ type: 'text', text }], isError })

async function callTool(params, site) {
  const args = params?.arguments ?? {}
  if (params?.name === 'lietuva_find') {
    if (typeof args.query !== 'string' || args.query.trim().length < 2)
      return content('query must be a few words', true)
    return content(resultsMarkdown(find(await site.systems(), args.query)))
  }
  if (params?.name === 'lietuva_system') {
    const known = (await site.systems()).some((s) => s.name === args.name)
    return known ? content(await site.markdown(args.name)) : content('No system has that name. Use lietuva_find.', true)
  }
  return null
}

const failure = (code, message) => ({ error: { code, message } })

async function answer({ method, params }, site) {
  if (method === 'initialize') {
    const asked = params?.protocolVersion
    return {
      result: {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: {} },
        serverInfo: { name: 'lietuva.dev', title: 'lietuva.dev registry', version: '1.0.0' },
      },
    }
  }
  if (method === 'ping') return { result: {} }
  if (method === 'tools/list') return { result: { tools: TOOLS } }
  if (method === 'tools/call') {
    const result = await callTool(params, site)
    return result ? { result } : failure(-32602, 'Unknown tool')
  }
  return failure(-32601, 'Method not found')
}

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-session-id',
}
const reply = (status, message) => Response.json({ jsonrpc: '2.0', id: null, ...message }, { status, headers: CORS })

/** `site` gives the registry's systems and a system's Markdown page. */
export async function mcp(request, site) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
  if (request.method !== 'POST')
    return new Response(null, { status: 405, headers: { ...CORS, allow: 'POST, OPTIONS' } })
  const body = await request.text()
  if (body.length > MAX_BODY) return reply(413, failure(-32600, 'The request is too large'))
  let message
  try {
    message = JSON.parse(body)
  } catch {
    return reply(400, failure(-32700, 'The body is not JSON'))
  }
  if (message?.jsonrpc !== '2.0' || typeof message.method !== 'string')
    return reply(400, failure(-32600, 'Send one JSON-RPC 2.0 request'))
  // A notification has no id and gets no answer.
  if (message.id === undefined) return new Response(null, { status: 202, headers: CORS })
  return reply(200, { id: message.id, ...(await answer(message, site)) })
}

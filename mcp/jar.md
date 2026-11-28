# Registrų centras

Register of Legal Entities: find a company by name or code, read its record and latest financial statements, and see whether it is late filing them.

- What it is: Juridinių asmenų registras
- Site it reads: registrucentras.lt (unofficial; not made or endorsed by registrucentras.lt)
- Package: `@lietuva-mcp/jar` (v0.1.0)
- npm: https://www.npmjs.com/package/@lietuva-mcp/jar
- Source: https://github.com/lietuva-mcp/jar
- Issues: https://github.com/lietuva-mcp/jar/issues
- In the registry: https://lietuva.dev/mcp/jar
- Licence: MIT; data: Registrų centras open data, CC BY 4.0

## Tools

| Tool | What it answers |
| --- | --- |
| `jar_search` | Legal entities (companies, partnerships, associations, public bodies) by a part of their name, in any case, or by their code: up to 20, each with its code, name, legal form, legal status and registration date. Entities that left the register only when asked for. |
| `jar_company` | One entity by its code: name, legal form, legal status and since when, registration and deregistration dates, registered office address, authorised capital, whether it is late filing its financial statements, and its last 3 years' balance sheet and profit and loss statement as last filed. |

## Install

Ask your AI:

> Install the jar MCP server from lietuva.dev: npx -y @lietuva-mcp/jar

Or add it to your MCP client's config:

```json
{
  "mcpServers": {
    "jar": {
      "command": "npx",
      "args": ["-y", "@lietuva-mcp/jar"]
    }
  }
}
```

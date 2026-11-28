# Vinted

Search Vinted in any of 25 countries and read a listing: price, condition, brand, and whether it is still available.

- What it is: Second-hand marketplace
- Site it reads: vinted.lt (unofficial; not made or endorsed by vinted.lt)
- Package: `@lietuva-mcp/vinted` (v0.1.1)
- npm: https://www.npmjs.com/package/@lietuva-mcp/vinted
- Source: https://github.com/lietuva-mcp/vinted
- Issues: https://github.com/lietuva-mcp/vinted/issues
- In the registry: https://lietuva.dev/mcp/vinted
- Licence: MIT

## Tools

| Tool | What it answers |
| --- | --- |
| `vinted_search` | Listings on one country's Vinted site (25 of them, `lt` to `uk`): up to 20 from the catalogue's first page, each with its summary in the site's language, its asking price and its page. Filters by price, in the site's currency, and orders by relevance, newest or price. |
| `vinted_item` | One listing, by its link: title, the seller's description, brand, asking price and currency, availability (`InStock`, or `OutOfStock` once sold or reserved) and condition. |

## Install

Ask your AI:

> Install the vinted MCP server from lietuva.dev: npx -y @lietuva-mcp/vinted

Or add it to your MCP client's config:

```json
{
  "mcpServers": {
    "vinted": {
      "command": "npx",
      "args": ["-y", "@lietuva-mcp/vinted"]
    }
  }
}
```

# Autoplius.lt

Search used cars on Autoplius.lt by price, year and mileage, and read a listing: specs, VIN as given, description.

- What it is: Used cars
- Site it reads: autoplius.lt (unofficial; not made or endorsed by autoplius.lt)
- Package: `@lietuva-mcp/autoplius` (v0.1.1)
- npm: https://www.npmjs.com/package/@lietuva-mcp/autoplius
- Source: https://github.com/lietuva-mcp/autoplius
- Issues: https://github.com/lietuva-mcp/autoplius/issues
- In the registry: https://lietuva.dev/mcp/autoplius
- Licence: MIT

## Tools

| Tool | What it answers |
| --- | --- |
| `autoplius_search` | Used cars for sale on Autoplius.lt: up to 20 from the search's first page, each with its summary in Lithuanian (make and model, first registration, body, fuel, gearbox, engine and power, mileage, then the town), its asking price, whether the seller marked it reserved, and its page. Filters by price in euros, year of first registration and mileage, and orders by relevance, newest or price. |
| `autoplius_item` | One car's listing, by its link: title, asking price, town, whether it is reserved, every parameter the listing gives in Lithuanian (first registration, mileage, engine, fuel, gearbox, VIN as given, and the rest) and the seller's description. |

## Install

Ask your AI:

> Install the autoplius MCP server from lietuva.dev: npx -y @lietuva-mcp/autoplius

Or add it to your MCP client's config:

```json
{
  "mcpServers": {
    "autoplius": {
      "command": "npx",
      "args": ["-y", "@lietuva-mcp/autoplius"]
    }
  }
}
```

# Atviri teisės aktai

Lithuanian codes, laws and Government-approved rules, one article at a time, each marked whether its text is in force today, with a link to e-tar.lt. Also legal definitions, cross-references, upcoming changes and Seimas votes. An unofficial mirror built from TAR open data.

- What it is: Lithuanian law, article by article
- Runs at: atviri-teises-aktai.lt
- Remote MCP server: https://atviri-teises-aktai.lt/mcp
- Made by: marrgss (community; listed after a review)
- Source: https://github.com/marrgss/lt-law
- Issues: https://github.com/marrgss/lt-law/issues
- In the registry: https://lietuva.dev/mcp/lt-law
- Licence: MIT; data: TAR open data, CC BY 4.0

## Tools

| Tool | What it answers |
| --- | --- |
| `search_law` | Find articles of Lithuanian codes, laws and rules by a reference ("DK 52", "CK 6.228") or by words. |
| `get_article` | The text of one article as published by the Seimas Chancellery, with its status today. |
| `get_articles` | Up to 20 articles in one call. |
| `find_definition` | Where a term is legally defined, in every act on the site. |
| `related` | The articles an article cites, and the articles and decisions that cite it. |
| `list_acts` | The acts on the site, searchable by name. |
| `get_act_contents` | The articles of one act in order, with their status. |
| `upcoming_changes` | Articles whose text or status changes in the next days. |
| `search_votes` | Seimas votes by draft number, law or words. |
| `get_vote` | One Seimas vote with every MP's choice. |
| `mp_votes` | How one MP voted. |

## Install

Ask your AI:

> Add the remote MCP server https://atviri-teises-aktai.lt/mcp to my MCP config as "lt-law"

Or add it to your MCP client's config:

```json
{
  "mcpServers": {
    "lt-law": {
      "type": "http",
      "url": "https://atviri-teises-aktai.lt/mcp"
    }
  }
}
```

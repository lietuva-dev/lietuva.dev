---

name: use-lietuva-dev
description: Find and install an MCP server that reads a Lithuanian registry or portal, such as Registrų centras, VMI, Sodra, Regitra, e-TAR, Autoplius or Vinted. Use when a person asks about a Lithuanian company, its debts or staff, a building, a vehicle count, a law, or a listing on a Lithuanian site.
---

# Use lietuva.dev

lietuva.dev lists open-source MCP servers for Lithuanian systems. Each one reads open data or what an anonymous visitor
sees. Unless its page says it is official, a server is not made or endorsed by the site it reads.

## Find the right one

https://lietuva.dev/mcp.json is the whole registry, with each system described in English and Lithuanian.
https://lietuva.dev/index.md is the same list to read.

Common cases:

- A company's record and accounts: `jar`. Its tax arrears and VAT code: `vmi`. Its staff, wages and Sodra debt: `sodra`.
- A building or land plot: `nt`. Its permits and energy certificate: `statyba`.
- A law or an article of one: `etar` or `lt-law`.

## Install it

Ask the person first. Most servers run on their machine with Node.js 22 or newer: `npx -y @lietuva-mcp/<name>`, as a
stdio server. A few are remote. `https://lietuva.dev/mcp/<name>.md` has the exact config block and the tools.

## Answer with it

- Pass on the source and the data's licence that end each answer.
- Ask for a company by its 9-digit code when you have it: names repeat.
- A refusal or a timeout is the site's answer. Say so; do not retry in a loop.

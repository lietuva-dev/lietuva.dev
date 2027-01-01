// The site's two languages: English at /, Lithuanian at /lt. Interface text lives here, and each system's Lithuanian
// text in src/data/lt.json.
import lt from '#data/lt.json'
import type { System } from '#lib/catalog.ts'

export type Lang = 'en' | 'lt'

interface SystemText {
  seo: string
  kind: string
  summary: string
  description: string
  questions: string[]
}

export const UI = {
  en: {
    title: 'lietuva.dev: MCP servers for Lithuanian registries and portals',
    description:
      'Open-source MCP servers that let Claude, ChatGPT and other AI read Lithuanian registries and portals: Registrų centras, VMI, Sodra, Regitra, e-TAR and more.',
    skip: 'Skip to content',
    home: 'lietuva.dev home',
    heroLine: "Opening Lithuania's",
    heroMark: 'systems to AI',
    lead: "So that ChatGPT, Claude and other assistants can easily use the country's registries and portals.",
    ai: 'AI',
    worksWith: 'Works with',
    registry: 'The registry',
    askTitle: 'What you can ask your AI',
    newest: 'New',
    official: 'Official',
    close: 'Close',
    ask: 'Ask your AI to install it',
    config: 'Or add it to your MCP config yourself',
    soon: "Not on npm yet, so it can't be installed with one command. Watch it on GitHub for the first release.",
    copy: 'Copy',
    copied: 'Copied',
    press: 'Press ⌘C',
    clients:
      'Needs Node.js 22 or newer. Works with Claude Desktop, Claude Code, Codex, Cursor and the ChatGPT desktop app; not with ChatGPT in the browser.',
    checkCompany: 'How to check a company',
    source: 'Source on GitHub',
    install: 'Install',
    questions: 'What you can ask',
    tools: 'Tools',
    contribute: 'Contributions are welcome',
    contributeText:
      'Know a Lithuanian portal or registry an AI should be able to read? Suggest it, or build it with us. Everything here is open source.',
    suggest: 'Suggest a system',
    how: 'How to contribute',
    powered: 'Powered by',
    data: 'Data',
  },
  lt: {
    title: 'lietuva.dev: Lietuvos registrai ir portalai per ChatGPT ir Claude',
    description:
      'Atvirojo kodo MCP serveriai, per kuriuos ChatGPT, Claude ir kitas DI skaito Lietuvos registrus bei portalus: Registrų centrą, VMI, Sodrą, Regitrą, e-TAR ir kitus.',
    skip: 'Pereiti prie turinio',
    home: 'lietuva.dev pradžia',
    heroLine: 'Atveriame Lietuvos',
    heroMark: 'sistemas DI',
    lead: 'Kad ChatGPT, Claude ir kiti asistentai galėtų patogiai naudotis šalies registrais ir portalais.',
    ai: 'DI',
    worksWith: 'Veikia su',
    registry: 'Registras',
    askTitle: 'Ko gali paklausti savo DI',
    newest: 'Nauja',
    official: 'Oficialus',
    close: 'Uždaryti',
    ask: 'Paprašyk savo DI įdiegti',
    config: 'Arba pridėk prie MCP nustatymų pats',
    soon: 'npm dar nėra, todėl viena komanda įdiegti negalima. Pirmos versijos lauk GitHub.',
    copy: 'Kopijuoti',
    copied: 'Nukopijuota',
    press: 'Spausk ⌘C',
    clients:
      'Reikia Node.js 22 ar naujesnės. Veikia su Claude Desktop, Claude Code, Codex, Cursor ir ChatGPT programa kompiuteriui, bet ne su ChatGPT naršyklėje.',
    checkCompany: 'Kaip patikrinti įmonę',
    source: 'Kodas GitHub',
    install: 'Kaip įsidiegti',
    questions: 'Ko gali paklausti',
    tools: 'Įrankiai (angliškai)',
    contribute: 'Prisidėk ir tu',
    contributeText:
      'Žinai Lietuvos portalą ar registrą, kurį DI turėtų mokėti skaityti? Pasiūlyk jį arba kurk kartu. Viskas čia yra atvirojo kodo.',
    suggest: 'Pasiūlyti sistemą',
    how: 'Kaip prisidėti',
    powered: 'Kuria',
    data: 'Duomenys',
  },
} as const

/** Pages whose Lithuanian address is in Lithuanian words. */
const LT_PATHS: Record<string, string> = { '/check-a-company': '/lt/imones-patikrinimas' }

/** A path in a language: `/mcp/jar` is `/lt/mcp/jar` in Lithuanian. */
export function localPath(path: string, lang: Lang): string {
  if (lang === 'en') return path
  return path === '/' ? '/lt' : (LT_PATHS[path] ?? `/lt${path}`)
}

const texts: Record<string, SystemText> = lt

/** A system's Lithuanian text, or null for one that has none yet: it is then shown in English only. */
export function ltText(name: string): SystemText | null {
  return Object.hasOwn(texts, name) ? texts[name] : null
}

/** A system with its card and page text in the page's language. */
export function localSystem(system: System, lang: Lang): System {
  const text = lang === 'lt' ? ltText(system.name) : null
  return text ? { ...system, kind: text.kind, summary: text.summary, description: text.description } : system
}

/** A page's search title. Two systems share the name Registrų centras, so the English one says what it holds too. */
export function pageTitle(system: System, lang: Lang): string {
  const text = lang === 'lt' ? ltText(system.name) : null
  const title = text ? text.seo : `${system.title} MCP server: ${system.kind}`
  // Search results cut a title at about 60 characters: the site's name goes only where it fits.
  return title.length <= 46 ? `${title} · lietuva.dev` : title
}

/** What a search result says under the title: one line on what the system answers, and that it is free. */
export function metaDescription(system: System, lang: Lang): string {
  return `${system.summary} ${lang === 'lt' ? 'Nemokama ir atvirojo kodo.' : 'Free and open source.'}`
}

/** Who made a server, in one sentence. */
export function provenance(system: System, lang: Lang): string {
  const { author, domain, official } = system
  if (lang === 'lt') {
    if (official) return `Oficialus serveris, jį prižiūri ${author}.`
    return author
      ? `Sukūrė ${author}, įtraukta po lietuva.dev peržiūros.`
      : `Neoficialus: ${domain} jo nekūrė ir nepatvirtino.`
  }
  if (official) return `Official server, run by ${author}.`
  return author
    ? `Made by ${author}, listed after a review by lietuva.dev.`
    : `Unofficial: not made or endorsed by ${domain}.`
}

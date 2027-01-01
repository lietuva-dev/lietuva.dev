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
    heroLine: 'Lithuanian systems,',
    heroMark: 'readable by AI',
    lead: "We're connecting the country's portals and registries into one modern registry, so the state, businesses and people can modernize faster.",
    worksWith: 'Works with',
    registry: 'The registry',
    registrySub: 'Lithuanian portals and registries an AI can use today. It grows with every system someone connects.',
    official: 'Official',
    community: 'Community',
    close: 'Close',
    ask: 'Ask your AI to install it',
    config: 'Or add it to your MCP config',
    soon: "Not on npm yet, so it can't be installed with one command. Watch it on GitHub for the first release.",
    copy: 'Copy',
    copied: 'Copied',
    press: 'Press ⌘C',
    source: 'Source on GitHub',
    install: 'Install',
    questions: 'What you can ask',
    tools: 'What your AI can do with it',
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
    heroLine: 'Lietuvos sistemos,',
    heroMark: 'suprantamos DI',
    lead: 'Jungiame šalies portalus ir registrus į vieną modernų registrą, kad valstybė, verslas ir žmonės galėtų greičiau modernizuotis.',
    worksWith: 'Veikia su',
    registry: 'Registras',
    registrySub:
      'Lietuvos portalai ir registrai, kuriais DI gali naudotis jau šiandien. Jų daugėja su kiekviena prijungta sistema.',
    official: 'Oficialus',
    community: 'Bendruomenės',
    close: 'Uždaryti',
    ask: 'Paprašyk savo DI įdiegti',
    config: 'Arba pridėk prie savo MCP nustatymų',
    soon: 'npm dar nėra, todėl viena komanda įdiegti negalima. Pirmos versijos lauk GitHub.',
    copy: 'Kopijuoti',
    copied: 'Nukopijuota',
    press: 'Spausk ⌘C',
    source: 'Kodas GitHub',
    install: 'Kaip įsidiegti',
    questions: 'Ko gali paklausti',
    tools: 'Ką su juo gali tavo DI',
    contribute: 'Prisidėk ir tu',
    contributeText:
      'Žinai Lietuvos portalą ar registrą, kurį DI turėtų mokėti skaityti? Pasiūlyk jį arba kurk kartu. Viskas čia yra atvirojo kodo.',
    suggest: 'Pasiūlyti sistemą',
    how: 'Kaip prisidėti',
    powered: 'Kuria',
    data: 'Duomenys',
  },
} as const

/** A path in a language: `/mcp/jar` is `/lt/mcp/jar` in Lithuanian. */
export function localPath(path: string, lang: Lang): string {
  if (lang === 'en') return path
  return path === '/' ? '/lt' : `/lt${path}`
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
  return text ? `${text.seo} · lietuva.dev` : `${system.title} MCP server: ${system.kind} · lietuva.dev`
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

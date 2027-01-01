// schema.org descriptions of the pages, so search engines know what each one is.
import type { System } from '#lib/catalog.ts'
import { type Lang, localPath, UI } from '#lib/i18n.ts'
import { ORGS, SITE } from '#lib/site.ts'

const pageUrl = (path: string, lang: Lang) => `${SITE}${localPath(path, lang)}`

export function homeData(systems: System[], lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'lietuva.dev',
        url: pageUrl('/', lang),
        description: UI[lang].description,
        inLanguage: lang,
        publisher: { '@type': 'Organization', name: 'lietuva.dev', url: SITE, sameAs: Object.values(ORGS) },
      },
      {
        '@type': 'ItemList',
        name: UI[lang].registry,
        itemListElement: systems.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: `${s.title}: ${s.kind}`,
          url: pageUrl(`/mcp/${s.name}`, lang),
        })),
      },
    ],
  }
}

export function systemData(system: System, lang: Lang) {
  const url = pageUrl(`/mcp/${system.name}`, lang)
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: `${system.title} MCP`,
        url,
        description: system.description,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'macOS, Windows, Linux',
        inLanguage: lang,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'EUR' },
        ...(system.version && { softwareVersion: system.version }),
        ...(system.repo && { sameAs: system.repo }),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'lietuva.dev', item: pageUrl('/', lang) },
          { '@type': 'ListItem', position: 2, name: `${system.title}: ${system.kind}`, item: url },
        ],
      },
    ],
  }
}

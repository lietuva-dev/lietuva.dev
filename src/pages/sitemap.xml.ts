import { getSystems } from '#lib/catalog.ts'
import { GUIDE } from '#lib/company-check.ts'
import { localPath, ltText } from '#lib/i18n.ts'
import { text } from '#lib/respond.ts'
import { SITE } from '#lib/site.ts'

// No lastmod: the site is rebuilt daily, and a date that changes when the page did not teaches crawlers to ignore it.
export const GET = async () => {
  const names = (await getSystems()).map((s) => s.name)
  const both = ['/', GUIDE, ...names.filter((n) => ltText(n)).map((n) => `/mcp/${n}`)]
  const english = names.filter((n) => !ltText(n)).map((n) => `/mcp/${n}`)
  const alternates = (path: string) =>
    (['en', 'lt'] as const)
      .map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${localPath(path, l)}"/>`)
      .join('')
  const urls = [
    ...both.flatMap((p) =>
      (['en', 'lt'] as const).map((l) => `  <url><loc>${SITE}${localPath(p, l)}</loc>${alternates(p)}</url>`)
    ),
    ...english.map((p) => `  <url><loc>${SITE}${p}</loc></url>`),
  ]
  return text(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    'application/xml'
  )
}

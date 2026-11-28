import { getSystems } from '#lib/catalog.ts'
import { text } from '#lib/respond.ts'
import { SITE } from '#lib/site.ts'

export const GET = async () => {
  const today = new Date().toISOString().slice(0, 10)
  const paths = ['/', ...(await getSystems()).map((s) => `/mcp/${s.name}`)]
  const urls = paths.map((p) => `  <url><loc>${SITE}${p === '/' ? '' : p}</loc><lastmod>${today}</lastmod></url>`)
  return text(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    'application/xml'
  )
}

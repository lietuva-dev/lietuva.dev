import { text } from '#lib/respond.ts'
import { SITE } from '#lib/site.ts'

export const GET = () => text(`User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`, 'text/plain')

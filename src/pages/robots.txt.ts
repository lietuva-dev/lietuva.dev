import { text } from '#lib/respond.ts'
import { SITE } from '#lib/site.ts'

// Everything here is public and meant to be read by AI, so every use is allowed.
export const GET = () =>
  text(
    `User-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`,
    'text/plain'
  )

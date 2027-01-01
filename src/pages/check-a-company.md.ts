import { guideMarkdown } from '#lib/company-check.ts'
import { text } from '#lib/respond.ts'

export const GET = () => text(guideMarkdown(), 'text/markdown')

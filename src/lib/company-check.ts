// The guide to checking a company: one page per language, and its Markdown twin.
import data from '#data/company-check.json'
import { type Lang, localPath } from '#lib/i18n.ts'
import { SITE } from '#lib/site.ts'

export const GUIDE = '/check-a-company'
export type Source = 'jar' | 'vmi' | 'sodra'
export const SOURCES: Source[] = ['jar', 'vmi', 'sodra']
export const guide = (lang: Lang) => data[lang]

export function guideData(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    url: `${SITE}${localPath(GUIDE, lang)}`,
    inLanguage: lang,
    mainEntity: guide(lang).qa.map(([name, text]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  }
}

export function guideMarkdown(): string {
  const g = guide('en')
  return `# ${g.heading}

${g.lead}

## ${g.questions}

${g.asks.map((a) => `- ${a}`).join('\n')}

## ${g.sources}

${SOURCES.map((s) => `- [\`${s}\`](${SITE}/mcp/${s}.md): ${g.facts[s]}`).join('\n')}

## ${g.install}

> ${g.ask}

## ${g.faq}

${g.qa.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}
`
}

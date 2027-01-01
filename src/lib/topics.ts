// The registry by topic, each system led by a question it answers (src/data/topics.json).
import data from '#data/topics.json'
import type { System } from '#lib/catalog.ts'
import { type Lang, UI } from '#lib/i18n.ts'

interface Topic {
  en: string
  lt: string
  systems: Record<string, Record<Lang, string>>
}
export interface Row {
  system: System
  /** A question it answers, or null for a system that topics.json does not name yet. */
  question: string | null
}

const topics = data as unknown as Topic[]

/** Every system once, under its topic; a new one that has none comes last, so the daily build still shows it. */
export function byTopic(systems: System[], lang: Lang): { title: string; rows: Row[] }[] {
  const left = new Map(systems.map((s) => [s.name, s]))
  const groups = topics.map((topic) => {
    const rows: Row[] = []
    for (const [name, question] of Object.entries(topic.systems)) {
      const system = left.get(name)
      if (!system) continue
      rows.push({ system, question: question[lang] })
      left.delete(name)
    }
    return { title: topic[lang], rows }
  })
  const rest = [...left.values()].map((system) => ({ system, question: null }))
  return [...groups, { title: UI[lang].newest, rows: rest }].filter((g) => g.rows.length > 0)
}

/** The question a system leads with in the registry. */
export function topicQuestion(name: string, lang: Lang): string | null {
  return topics.find((t) => Object.hasOwn(t.systems, name))?.systems[name][lang] ?? null
}

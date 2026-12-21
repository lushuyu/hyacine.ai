import type { Language } from '@/lib/language'
import { articleHref, articles, formatDate } from './articles'
import { benches, useBenchResults } from './bench-data'
import { Arrow } from './marks'

type Update = { date: string; kind: Record<Language, string>; title: Record<Language, string>; href: string }

const kinds = {
  analysis: { zh: '分析', en: 'Analysis' },
  bench: { zh: '评测', en: 'Benchmark' },
  teams: { zh: '团队', en: 'Agent teams' },
}

// Fixed events; the benchmark runs add their own from their snapshots.
const events: Update[] = [
  {
    date: '2026-12-20',
    kind: kinds.teams,
    title: { zh: 'HATB 开跑：8 种配置，48 道题各跑 2 次', en: 'HATB starts: 8 configurations, 48 tasks, 2 attempts each' },
    href: '/research/hatb/',
  },
]

const day = (epoch: number) => {
  const d = new Date(epoch * 1000)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

function useUpdates() {
  const results = useBenchResults() ?? []
  const runs: Update[] = results.flatMap(({ study, runs, started, finished }) => {
    const items: Update[] = []
    if (started) items.push({
      date: day(started), kind: kinds.bench, href: study.href,
      title: { zh: `开始评测 ${study.name}`, en: `${study.name}: runs start` },
    })
    if (finished) {
      const scores = benches.flatMap(({ key, name }) => {
        const rate = runs[key]?.rate
        return rate === undefined ? [] : [`${name} ${rate.toFixed(1)}%`]
      })
      items.push({
        date: day(finished), kind: kinds.bench, href: study.href,
        title: { zh: `${study.name} 评测完成：${scores.join('，')}`, en: `${study.name} finished: ${scores.join(', ')}` },
      })
    }
    return items
  })
  const posts: Update[] = articles.map((article) => ({ date: article.date, kind: article.kind ?? kinds.analysis, title: article.title, href: articleHref(article.slug) }))
  return [...events, ...runs, ...posts].sort((a, b) => b.date.localeCompare(a.date))
}

// The newest work across Research, as a dated list.
export function Updates({ lang, limit, compact }: { lang: Language; limit: number; compact?: boolean }) {
  const items = useUpdates().slice(0, limit)
  return (
    <ol className="updates" data-compact={compact || undefined}>
      {items.map((item) => (
        <li key={item.href + item.date + item.title.en}>
          <a href={item.href}>
            <span className="updates-meta">
              <time dateTime={item.date} title={formatDate(item.date, lang)}>{item.date.replaceAll('-', '.')}</time>
              <span>{item.kind[lang]}</span>
            </span>
            <span className="updates-title">{item.title[lang]}</span>
            <Arrow direction="right" />
          </a>
        </li>
      ))}
    </ol>
  )
}

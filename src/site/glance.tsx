import { useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import type { Language } from '@/lib/language'
import { benches, harness, useBenchResults, type BenchKey, type Result, type Run } from './bench-data'

type Metric = {
  key: string
  title: Record<Language, string>
  note: Record<Language, string>
  // Higher is better for a pass rate; lower for cost and time.
  higher: boolean
  value: (run: Run) => number | undefined
  format: (value: number) => string
  detail?: (run: Run) => string | undefined
}

const minutes = (seconds: number) => Math.round(seconds / 60) + ' min'

const metrics: Metric[] = [
  {
    key: 'rate',
    title: { zh: '通过率', en: 'Pass rate' },
    note: { zh: '每题 2 次尝试 · 越高越好', en: '2 attempts per task · Higher is better' },
    higher: true,
    value: (run) => run.rate,
    format: (value) => value.toFixed(1) + '%',
    detail: (run) => (run.ci === undefined ? undefined : '± ' + run.ci.toFixed(1)),
  },
  {
    key: 'cost',
    title: { zh: '每次尝试的费用', en: 'Cost per attempt' },
    note: { zh: '美元，按公开 API 价格 · 越低越好', en: 'USD at the public API price · Lower is better' },
    higher: false,
    value: (run) => run.perAttempt,
    format: (value) => '$' + value.toFixed(value < 1 ? 3 : 2),
  },
  {
    key: 'time',
    title: { zh: '每次尝试的用时', en: 'Time per attempt' },
    note: { zh: '中位数 · 越低越好', en: 'Median · Lower is better' },
    higher: false,
    value: (run) => run.seconds,
    format: minutes,
  },
]

// One small chart: a bar per model, best first, a model still running marked as such.
function Panel({ metric, bench, results, lang }: { metric: Metric; bench: BenchKey; results?: Result[]; lang: Language }) {
  const zh = lang === 'zh'
  const rows = (results ?? []).map((result) => {
    const run = result.runs[bench]
    return { result, run, value: run ? metric.value(run) : undefined }
  })
  const values = rows.flatMap(({ value }) => (value === undefined ? [] : [value]))
  const top = Math.max(...values, metric.key === 'rate' ? 100 : 0) || 1
  rows.sort((a, b) => (a.value === undefined ? 1 : b.value === undefined ? -1 : metric.higher ? b.value - a.value : a.value - b.value))
  return (
    <figure className="glance-panel">
      <figcaption>
        <h3>{metric.title[lang]}</h3>
        <p>{metric.note[lang]}</p>
      </figcaption>
      <ol>
        {rows.map(({ result, run, value }) => (
          <li key={result.study.href}>
            <a href={result.study.href}>
              <span className="glance-name">
                <span lang="en">{result.study.name}</span>
                {run && value !== undefined && (
                  <small>{run.running ? (zh ? `进行中 ${run.done}/${run.total}` : `running ${run.done}/${run.total}`) : metric.detail?.(run)}</small>
                )}
              </span>
              <span className="glance-bar" data-running={run?.running || undefined}>
                <i style={{ width: value === undefined ? 0 : (100 * value) / top + '%' }} />
              </span>
              <span className="glance-value">{value === undefined ? '—' : metric.format(value)}</span>
            </a>
          </li>
        ))}
        {!results && <li className="glance-wait">{zh ? '读取中…' : 'Loading…'}</li>}
      </ol>
    </figure>
  )
}

// The measured models at a glance: pass rate, cost and time on one benchmark at a time.
export function Glance({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  const results = useBenchResults()
  const [bench, setBench] = useState<BenchKey>('maxx')
  return (
    <div className="glance">
      <div className="glance-controls">
        <GlassTabs aria-label={zh ? '评测集' : 'Benchmark'} value={bench} onValueChange={setBench}
          options={benches.map(({ key, name }) => ({ label: <span lang="en">{name}</span>, value: key }))} />
        <span>{zh ? '智能体框架' : 'Agent harness'} · <span lang="en">{harness.name}</span></span>
      </div>
      <div className="glance-panels">
        {metrics.map((metric) => <Panel key={metric.key} metric={metric} bench={bench} results={results} lang={lang} />)}
      </div>
    </div>
  )
}

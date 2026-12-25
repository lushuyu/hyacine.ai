import { brief, labels, teams, useHatb, type Estimate, type Gains } from './hatb-data'
import type { Language } from '@/lib/language'

// One colour per model, in the order the data lists them.
export const hue = (index: number) => ['var(--violet)', 'var(--amber)'][index] ?? 'var(--ink)'

// Which colour is which model.
export function ModelKey({ models }: { models: { id: string; name: string; color: string }[] }) {
  return (
    <ul className="hatb-key">
      {models.map(({ id, name, color }) => <li key={id} lang="en" style={{ color }}><i />{name}</li>)}
    </ul>
  )
}

export function signed(value: number) {
  const magnitude = Math.abs(value).toFixed(1)
  return magnitude === '0.0' ? magnitude : (value < 0 ? '−' : '+') + magnitude
}

export function extent(values: Gains) {
  const bounds = values.flatMap((v) => v ? [v.hati, ...v.ci95] : [])
  // Two equal steps on each side of zero, covering even the outermost CI.
  const half = Math.max(0.1, ...bounds.map((n) => Math.abs(n) / 2))
  const unit = 10 ** Math.floor(Math.log10(half))
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((n) => n * unit >= half) ?? 10
  return 2 * step * unit
}

export function Whisker({ value, limit }: { value?: Estimate; limit: number }) {
  const x = (n: number) => (50 + 50 * n / limit) + '%'
  const significant = value?.p_holm != null && value.p_holm < 0.05
  return (
    <svg className="hatb-mark" aria-hidden="true">
      <line x1="50%" x2="50%" y2="100%" stroke="#9292a8" strokeWidth="1.2" />
      {value && (
        <g stroke="currentColor" strokeWidth="1.6">
          <line x1={x(value.ci95[0])} x2={x(value.ci95[1])} y1="50%" y2="50%" />
          {value.ci95.map((bound, i) => (
            <line key={i} x1={x(bound)} x2={x(bound)} y1="calc(50% - 3px)" y2="calc(50% + 3px)" />
          ))}
          <circle cx={x(value.hati)} cy="50%" r="3.6" fill={significant ? 'currentColor' : '#fafafa'} />
        </g>
      )}
    </svg>
  )
}

// The index so far, one row per team shape; the caller names the benchmark.
export function HatbPreview({ lang }: { lang: Language }) {
  const { sample, models } = useHatb()
  const zh = lang === 'zh'
  const hued = models.map((model, i) => ({ ...model, color: hue(i) }))
  // A model joins once it has an index to show.
  const scored = hued.filter(({ pooled }) => pooled.some(Boolean))
  const seen = scored.length ? scored : hued.slice(0, 1)
  const limit = extent(seen.flatMap(({ pooled }) => pooled))
  const finished = models.every(({ progress: { total } }) => total.planned && total.done >= total.planned)
  return (
    <>
      {sample && <span className="hatb-sample">示例数据 · Sample data</span>}
      {seen.length > 1 && <ModelKey models={seen} />}
      <div className="hatb-mini" style={{ gridTemplateColumns: `max-content minmax(0, 1fr) repeat(${seen.length}, 46px)` }}>
        <span>HATI (pp)</span>
        {teams.map((team, i) => (
          <div key={team}>
            <span>{(brief[team] ?? labels[team])[lang]}</span>
            <div className="hatb-mini-marks" data-count={seen.length}>
              {seen.map(({ id, color, pooled }) => <div key={id} style={{ color }}><Whisker value={pooled[i]} limit={limit} /></div>)}
            </div>
            {seen.map(({ id, color, pooled }) => (
              <span key={id} className="hatb-mini-value" style={seen.length > 1 ? { color } : undefined}>{pooled[i] ? signed(pooled[i].hati) : '—'}</span>
            ))}
          </div>
        ))}
      </div>
      {!finished && (
        <p className="hatb-mini-note">{zh ? '仍在运行，结果可能不准确 · 跑完后开源' : 'Still running; results may be wrong · Open source when finished'}</p>
      )}
    </>
  )
}

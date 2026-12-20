import { brief, labels, teams, useHatb, type Estimate, type Gains } from './hatb-data'
import type { Language } from '@/lib/language'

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
  const { pooled, progress } = models[0]
  const { done, planned } = progress.total
  const zh = lang === 'zh'
  const limit = extent(pooled)
  return (
    <>
      {sample && <span className="hatb-sample">示例数据 · Sample data</span>}
      <div className="hatb-mini">
        <span>HATI (pp)</span>
        {teams.map((team, i) => (
          <div key={team}>
            <span>{(brief[team] ?? labels[team])[lang]}</span>
            <Whisker value={pooled[i]} limit={limit} />
            <span>{pooled[i] ? signed(pooled[i].hati) : '—'}</span>
          </div>
        ))}
      </div>
      {!(planned && done >= planned) && (
        <p className="hatb-mini-note">{zh ? '仍在运行，结果可能不准确 · 跑完后开源' : 'Still running; results may be wrong · Open source when finished'}</p>
      )}
    </>
  )
}

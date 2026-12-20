import { teams, useHatb, type Estimate, type Gains } from './hatb-data'

export function signed(value: number) {
  const magnitude = Math.abs(value).toFixed(1)
  return magnitude === '0.0' ? magnitude : (value < 0 ? '−' : '+') + magnitude
}

export function extent(values: Gains) {
  const bounds = values.flatMap((v) => v ? [v.hati, ...v.ci95] : [])
  return Math.max(1, Math.ceil(Math.max(...bounds.map(Math.abs))))
}

export function Whisker({ value, limit }: { value?: Estimate; limit: number }) {
  const x = (n: number) => (50 + 50 * n / limit) + '%'
  const significant = value?.p_holm != null && value.p_holm < 0.05
  return (
    <svg className="hatb-mark" aria-hidden="true">
      <line x1="50%" x2="50%" y2="100%" stroke="#a3a4b5" />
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

export function HatbPreview() {
  const { sample, models } = useHatb()
  const { pooled } = models[0]
  const limit = extent(pooled)
  return (
    <>
      <div>
        <h3 lang="en">Hyacine Agent Team Benchmark</h3>
        {sample && <span className="hatb-sample">示例数据 · Sample data</span>}
      </div>
      <div className="hatb-mini">
        <span>HATI (pp)</span>
        {teams.map((team, i) => (
          <div key={team}>
            <span>{team}</span>
            <Whisker value={pooled[i]} limit={limit} />
            <span>{pooled[i] ? signed(pooled[i].hati) : '—'}</span>
          </div>
        ))}
      </div>
    </>
  )
}

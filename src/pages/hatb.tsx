import { useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useLanguage, type Language } from '@/lib/language'
import { configs, labels, teams, useHatb, type Config, type Gains, type Panel } from '@/site/hatb-data'
import { extent, signed, Whisker } from '@/site/hatb-forest'
import { Arrow } from '@/site/marks'
import { Shell } from '@/site/shell'

export function HatbPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'
  const { models, sample, tasks, tiers, placeholder } = useHatb()
  const [selection, setSelection] = useState('')
  const model = models.find(({ id }) => id === selection) ?? models[0]
  const { panels, pooled, divisibility } = model
  const families = panels.map(({ name, solo, gains }) => ({ name, solo: solo ?? '—', gains }))
  const columns = placeholder || pooled.some(Boolean)
    ? [...families, { name: zh ? '全部' : 'All', gains: pooled }]
    : families
  const spend = logScale(panels.flatMap((panel) => panel.lines.flatMap((line) => line.points.map((p) => p.spend))))

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <div className="hatb" data-placeholder={placeholder || undefined}>
        <header data-anchor="overview">
          <a href="/research/" className="return"><Arrow direction="left" />Hyacine Research</a>
          <div className="hatb-title">
            <h1 lang="en">Hyacine Agent Team Benchmark</h1>
            {sample && <span className="hatb-sample">示例数据 · Sample data</span>}
          </div>
          <p className="dek">
            {zh ? '在模型和总词元预算相同的条件下，智能体团队比单个智能体能多解出多少科学任务？'
              : 'How many more science tasks can a team solve than a single agent with the same model and token budget?'}
          </p>
          <div className="hatb-facts">
            <span>{model.name}</span>
            <span>{tasks ?? '—'} {zh ? '项任务' : 'tasks'}</span>
            <span>{tiers.length || '—'} {zh ? '档预算' : 'budget tiers'}</span>
          </div>
          {models.length > 1 && (
            <div className="hatb-models">
              <GlassTabs aria-label={zh ? '模型' : 'Model'} value={model.id} onValueChange={setSelection}
                options={models.map(({ name, id }) => ({ label: name, value: id }))} />
            </div>
          )}
        </header>

        <Forest title={zh ? '各任务集的 HATI' : 'HATI by task family'} anchor="families" columns={columns} lang={lang} />

        <section className="index" data-anchor="spend">
          <div className="hatb-heading">
            <h2>{zh ? '词元消耗与通过率' : 'Spend vs. solved'}</h2>
            <span>{zh ? '每项任务平均词元数 · 通过率' : 'Mean tokens per task · Pass rate'}</span>
          </div>
          <div className="hatb-panels">
            {panels.map((panel) => <Spend key={panel.key} panel={panel} scale={spend} />)}
          </div>
        </section>

        <section className="index" data-anchor="cost">
          <div className="hatb-heading">
            <h2>{zh ? '每解出一题的词元消耗' : 'Tokens per solved task'}</h2>
            <span>{zh ? '预算 1B' : '1B budget'}</span>
          </div>
          <Costs panels={panels} lang={lang} />
        </section>

        {(placeholder || divisibility.some(({ gains }) => gains.some(Boolean))) && (
          <Forest title={zh ? '按任务可拆分性划分的增益' : 'Gain by divisibility'} anchor="divisibility" lang={lang}
            columns={divisibility.map(({ key, gains }) => ({ name: labels[key][lang], gains }))} />
        )}
      </div>
    </Shell>
  )
}

// Let long CamelCase family names wrap between words in narrow columns.
function FamilyName({ name }: { name: string }) {
  return <>{name.split(/(?<=[a-z])(?=[A-Z])/).map((part, i) => (
    <span key={i}>{i > 0 && <wbr />}{part}</span>
  ))}</>
}

function RowLabel({ code, lang }: { code: Config; lang: Language }) {
  return <th scope="row"><span>{code}</span>{labels[code][lang]}</th>
}

function Forest({ title, anchor, columns, lang }: {
  title: string; anchor: string; columns: { name: string; solo?: string; gains: Gains }[]; lang: Language
}) {
  const values = columns.flatMap(({ gains }) => gains)
  const limit = extent(values)
  const ticks = values.some(Boolean) ? ['−' + limit, '0', '+' + limit] : ['—', '—', '—']
  return (
    <section className="index" data-anchor={anchor}>
      <div className="hatb-heading">
        <h2>{title}</h2>
        <span>HATI (pp) · 95% CI {values.some((v) => v?.p_holm != null) && <b>● Holm p &lt; 0.05</b>}</span>
      </div>
      <table aria-label={title}>
        <thead>
          <tr>
            <th scope="col">{lang === 'zh' ? '团队形式' : 'Team shape'}</th>
            {columns.map(({ name, solo }) => (
              <th scope="col" key={name}>
                <FamilyName name={name} />{solo && <small>{solo}</small>}
                <div className="hatb-cell">
                  <Axis ticks={ticks} />
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {teams.map((code, i) => (
            <tr key={code}>
              <RowLabel code={code} lang={lang} />
              {columns.map(({ name, gains }) => {
                const value = gains[i]
                return (
                  <td key={name}>
                    <div className="hatb-cell">
                      <Whisker value={value} limit={limit} />
                      <div className="hatb-value">
                        {value ? signed(value.hati) : '—'}
                        <small>{value ? '[' + value.ci95.map(signed).join(', ') + ']' : '—'}</small>
                      </div>
                    </div>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

function tokens(value: number) {
  const power = Math.max(0, Math.min(3, Math.floor(Math.log10(value) / 3)))
  return Number((value / 1000 ** power).toPrecision(3)) + ['', 'K', 'M', 'B'][power]
}

// Use a common log domain for the families, even when their observed spends differ.
function logScale(values: number[]) {
  const low = values.length ? Math.min(...values) : 1
  const high = values.length ? Math.max(...values) : 1
  const min = low === high ? low / 2 : low
  const max = low === high ? high * 2 : high
  return {
    ticks: values.length ? [min, Math.sqrt(min * max), max].map(tokens) : ['—', '—', '—'],
    x: (value: number) => 100 * Math.log(value / min) / Math.log(max / min) + '%',
  }
}

function Axis({ ticks }: { ticks: string[] }) {
  return <div className="hatb-axis">{ticks.map((label, i) => <span key={i}>{label}</span>)}</div>
}

function Costs({ panels, lang }: { panels: Panel[]; lang: Language }) {
  const scale = logScale(panels.flatMap(({ costs }) => costs.filter((cost) => cost !== undefined)))
  return (
    <table className="hatb-cost">
      <thead>
        <tr>
          <th scope="col">{lang === 'zh' ? '配置' : 'Configuration'}</th>
          {panels.map(({ name, key }) => (
            <th scope="col" key={key}>
              <FamilyName name={name} />
              <div className="hatb-cell"><Axis ticks={scale.ticks} /></div>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {configs.map((code, i) => (
          <tr key={code}>
            <RowLabel code={code} lang={lang} />
            {panels.map(({ key, costs }) => (
              <td key={key}>
                <div className="hatb-cell">
                  <svg aria-hidden="true" className="hatb-mark">
                    {['0%', '50%', '100%'].map((x) => <line key={x} x1={x} x2={x} y2="100%" stroke="var(--rule)" />)}
                    {costs[i] && <circle cx={scale.x(costs[i])} cy="50%" r="4" fill="currentColor" />}
                  </svg>
                  <div className="hatb-value">{costs[i] ? tokens(costs[i]) : '—'}</div>
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Spend({ panel, scale }: { panel: Panel; scale: ReturnType<typeof logScale> }) {
  const ends = panel.lines.map((line) => line.points.at(-1))
  const [solo, team] = ends
  // Separate the two labels if the pass rates finish within one text line.
  const offsets = solo && team && Math.abs(solo.rate - team.rate) < 0.09
    ? (solo.rate <= team.rate ? [10, -10] : [-10, 10]) : [0, 0]
  const y = (rate: number) => (1 - rate) * 200
  return (
    <figure>
      <figcaption>{panel.name}</figcaption>
      <div className="hatb-line">
        <svg height="200" width="100%" role="img" aria-label={panel.name}>
          <desc>{panel.lines.map(({ code, points }) => code + ' ' + points.map(({ spend, rate }) =>
            tokens(spend) + ' / ' + (rate * 100).toFixed(1) + '%').join(', ')).join(' · ')}</desc>
          {[0, 25, 50, 75, 100].map((pct) => (
            <g key={pct} transform={`translate(0 ${y(pct / 100)})`}>
              <line x2="100%" stroke="var(--rule)" />
              <text x="-10" y="4" textAnchor="end" fill="var(--muted)">{pct}%</text>
            </g>
          ))}
          {panel.lines.map(({ code, points }, i) => {
            const end = ends[i]
            return (
              <g key={code} color={i ? 'var(--violet)' : 'var(--ink)'}>
                {points.map(({ spend, rate, tier }, j) => (
                  <g key={tier}>
                    {j > 0 && <line x1={scale.x(points[j - 1].spend)} y1={y(points[j - 1].rate)}
                      x2={scale.x(spend)} y2={y(rate)} stroke="currentColor" strokeWidth="2" />}
                    <circle cx={scale.x(spend)} cy={y(rate)} r="4" fill="currentColor">
                      <title>{code} · {tier}B · {tokens(spend)} · {(rate * 100).toFixed(1)}%</title>
                    </circle>
                  </g>
                ))}
                {end && <text x={scale.x(end.spend)} dx="10" y={y(end.rate) + offsets[i] + 4} fill="currentColor" fontWeight="600">{code}</text>}
              </g>
            )
          })}
          {!solo && !team && <text x="50%" y="100" fill="var(--muted)">—</text>}
        </svg>
        <Axis ticks={scale.ticks} />
      </div>
    </figure>
  )
}

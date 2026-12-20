import { useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useLanguage, type Language } from '@/lib/language'
import { configs, labels, setups, teams, useHatb, type Live, type Config, type Gains, type Panel } from '@/site/hatb-data'
import { extent, signed, Whisker } from '@/site/hatb-forest'
import { Arrow } from '@/site/marks'
import { Shell } from '@/site/shell'

export function HatbPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'
  const { models, sample, tasks, tiers, placeholder, live, connected } = useHatb(true)
  const [selection, setSelection] = useState('')
  const model = models.find(({ id }) => id === selection) ?? models[0]
  const { panels, pooled, divisibility, progress, usage } = model
  // The solo setup each family's gains are measured against, by name.
  const baseline = (solo?: string) => solo && solo in labels ? (zh ? '对照：' : 'vs. ') + labels[solo as Config][lang] : '—'
  const families = panels.map(({ name, solo, gains }) => ({ name, solo: baseline(solo), gains }))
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
            {zh ? '在模型和总 token 预算相同的条件下，智能体团队比单个智能体能多解出多少科学任务？'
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

        <About lang={lang} />

        <Forest title={zh ? '各任务集的 HATI' : 'HATI by task family'} anchor="families" columns={columns} lang={lang} />

        <section className="index" data-anchor="spend">
          <div className="hatb-heading">
            <h2>{zh ? 'Token 消耗与通过率' : 'Spend vs. solved'}</h2>
            <span>{zh ? '每题平均 token · 通过率' : 'Mean tokens per task · Pass rate'}</span>
          </div>
          <div className="hatb-panels">
            {panels.map((panel) => <Spend key={panel.key} panel={panel} scale={spend} lang={lang} />)}
          </div>
          {panels[0] && (
            <ul className="hatb-legend">
              {panels[0].lines.map(({ code }, i) => (
                <li key={code} style={{ color: i ? 'var(--violet)' : 'var(--ink)' }}><i />{labels[code][lang]}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="index" data-anchor="cost">
          <div className="hatb-heading">
            <h2>{zh ? '每解出一题的 token' : 'Tokens per solved task'}</h2>
            <span>{zh ? '预算 1B' : '1B budget'}</span>
          </div>
          <Costs panels={panels} lang={lang} />
        </section>

        {divisibility.some(({ gains }) => gains.some(Boolean)) && (
          <Forest title={zh ? '按可拆分性分组的增益' : 'Gain by divisibility'} anchor="divisibility" lang={lang}
            columns={divisibility.map(({ key, gains }) => ({ name: labels[key][lang], gains }))} />
        )}

        <Setups lang={lang} />

        {(progress.rows.length > 0 || live) && <Runs progress={progress} panels={panels} lang={lang} live={live} connected={connected} />}

        {(usage.total || usage.rows.length > 0) && <UsageSection usage={usage} lang={lang} />}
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
  return <th scope="row">{labels[code][lang]}<span className="hatb-basis">{setups[code].basis[lang]}</span></th>
}

function Forest({ title, anchor, columns, lang }: {
  title: string; anchor: string; columns: { name: string; solo?: string; gains: Gains }[]; lang: Language
}) {
  const values = columns.flatMap(({ gains }) => gains)
  const limit = extent(values)
  const hasValues = values.some(Boolean)
  const ticks = [-2, -1, 0, 1, 2].map((i) => {
    if (!hasValues) return '—'
    const magnitude = Number((Math.abs(i) * limit / 2).toPrecision(3))
    return (i < 0 ? '−' : i > 0 ? '+' : '') + magnitude
  })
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
  const decade = 10 ** Math.floor(Math.log10(low))
  const start = [5, 2.5, 2, 1].find((factor) => factor * decade <= low) ?? 1
  // Prefer doublings for nearby budgets. For wider ranges use whole decades.
  const wide = high > start * decade * 8
  const min = wide ? decade : start * decade
  const ratio = wide ? 10 ** Math.ceil(Math.log10(high / min) / 3) : 2
  let max = min
  const ticks = [min]
  do {
    max *= ratio
    ticks.push(max)
  } while (max < high)
  const x = (value: number) => 100 * Math.log(value / min) / Math.log(max / min) + '%'
  return {
    ticks: ticks.map((n) => values.length ? tokens(n) : '—'),
    guides: ticks.map(x),
    x,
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
                    {scale.guides.map((x) => <line key={x} x1={x} x2={x} y2="100%" stroke="var(--rule)" />)}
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

function Spend({ panel, scale, lang }: { panel: Panel; scale: ReturnType<typeof logScale>; lang: Language }) {
  const [solo, team] = panel.lines.map((line) => line.points.at(-1))
  const y = (rate: number) => (1 - rate) * 200
  return (
    <figure>
      <figcaption>{panel.name}</figcaption>
      <div className="hatb-line">
        <svg height="200" width="100%" role="img" aria-label={panel.name}>
          <desc>{panel.lines.map(({ code, points }) => labels[code][lang] + ' ' + points.map(({ spend, rate }) =>
            tokens(spend) + ' / ' + (rate * 100).toFixed(1) + '%').join(', ')).join(' · ')}</desc>
          {[0, 25, 50, 75, 100].map((pct) => (
            <g key={pct} transform={`translate(0 ${y(pct / 100)})`}>
              <line x2="100%" stroke="var(--rule)" />
              <text x="-10" y="4" textAnchor="end" fill="var(--muted)">{pct}%</text>
            </g>
          ))}
          {panel.lines.map(({ code, points }, i) => {
            return (
              <g key={code} color={i ? 'var(--violet)' : 'var(--ink)'}>
                {points.map(({ spend, rate, tier }, j) => (
                  <g key={tier}>
                    {j > 0 && <line x1={scale.x(points[j - 1].spend)} y1={y(points[j - 1].rate)}
                      x2={scale.x(spend)} y2={y(rate)} stroke="currentColor" strokeWidth="2" />}
                    <circle cx={scale.x(spend)} cy={y(rate)} r="4" fill="currentColor">
                      <title>{labels[code][lang]} · {tier}B · {tokens(spend)} · {(rate * 100).toFixed(1)}%</title>
                    </circle>
                  </g>
                ))}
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

function stamp(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

type Progress = ReturnType<typeof useHatb>['models'][number]['progress']

// Tasks finished out of planned, per configuration, budget tier and family.
function Runs({ progress, panels, lang, live, connected }: { progress: Progress; panels: Panel[]; lang: Language; live?: Live; connected: boolean }) {
  const zh = lang === 'zh'
  const { rows, total, updated, stages } = progress
  const share = (done: number, planned: number) => (planned ? (100 * done) / planned : 0)
  const steps: Record<string, { name: string; what: string }> = zh ? {
    calibrate: { name: '校准预算', what: '开发题上单干、不设上限，定出基准预算 B' },
    dev: { name: '选对照', what: '开发题上单干和单干多次择优各跑 1B，选出每个任务集的对照' },
  } : {
    calibrate: { name: 'Calibrating the budget', what: 'Solo on the development tasks with no limit, to set the base budget B' },
    dev: { name: 'Choosing baselines', what: 'Solo and Solo, best of several at 1B on the development tasks, to pick each family\'s baseline' },
  }
  return (
    <section className="index" data-anchor="progress">
      <div className="hatb-heading">
        <h2>{zh ? '运行进度' : 'Run progress'}</h2>
        <span>
          {zh ? '已完成' : 'Done'} {total.done} / {total.planned}
          {updated && <> · {zh ? '更新于' : 'Updated'} <time dateTime={updated.toISOString()}>{stamp(updated)}</time></>}
        </span>
      </div>
      {live && <LiveView live={live} connected={connected} lang={lang} panels={panels} />}
      <div className="hatb-total" role="progressbar" aria-label={zh ? '总进度' : 'Overall progress'}
        aria-valuemin={0} aria-valuemax={total.planned} aria-valuenow={total.done}>
        <i style={{ width: share(total.done, total.planned) + '%' }} />
      </div>
      {stages.length > 0 && (
        <table className="hatb-progress hatb-stages">
          <thead><tr><th scope="col" colSpan={2}>{zh ? '准备阶段' : 'Before the test runs'}</th></tr></thead>
          <tbody>
            {stages.map(({ key, done, planned }) => (
              <tr key={key}>
                <th scope="row">{steps[key]?.name ?? key}{steps[key] && <span className="hatb-basis">{steps[key].what}</span>}</th>
                <td>
                  <div className="hatb-run" data-complete={done === planned ? '' : undefined}>
                    <div className="hatb-bar"><i style={{ width: share(done, planned) + '%' }} /></div>
                    <span>{done}<small> / {planned}</small></span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <table className="hatb-progress">
        <thead>
          <tr>
            <th scope="col">{zh ? '配置' : 'Configuration'}</th>
            {panels.map(({ key, name }) => <th scope="col" key={key}><FamilyName name={name} /></th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, tier, cells }) => (
            <tr key={code + '@' + tier}>
              <th scope="row">{labels[code][lang]}<small>{tier}B</small></th>
              {cells.map((cell, i) => (
                <td key={panels[i]?.key ?? i}>
                  <div className="hatb-run" data-complete={cell && cell.done === cell.planned ? '' : undefined}>
                    <div className="hatb-bar"><i style={{ width: cell ? share(cell.done, cell.planned) + '%' : 0 }} /></div>
                    <span>{cell ? <>{cell.done}<small> / {cell.planned}</small></> : '—'}</span>
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

type Usage = ReturnType<typeof useHatb>['models'][number]['usage']

function money(value: number | undefined, currency = 'USD') {
  if (value === undefined) return '—'
  const sign = currency === 'USD' ? '$' : currency === 'CNY' ? '¥' : ''
  const digits = value < 1 ? 3 : 2
  return sign + value.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + (sign ? '' : ' ' + currency)
}

function duration(seconds?: number) {
  if (seconds === undefined) return '—'
  const s = Math.round(seconds)
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60
  return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(r).padStart(2, '0')}s`
}

const percent = (value?: number) => (value === undefined ? '—' : (value * 100).toFixed(1) + '%')
const short = (value?: number) => (value === undefined ? '—' : tokens(value))

// Tokens, speed and cost, as the benchmark pages show them: the totals, how the
// tokens split, the price they are counted at, then one row per configuration.
function UsageSection({ usage, lang }: { usage: Usage; lang: Language }) {
  const zh = lang === 'zh'
  const { total, rows, price } = usage
  const currency = price?.currency ?? 'USD'
  const parts = [
    { key: 'output', label: zh ? '输出' : 'Output' },
    { key: 'miss', label: zh ? '输入（未命中缓存）' : 'Input, cache miss' },
    { key: 'hit', label: zh ? '输入（命中缓存）' : 'Input, cache hit' },
  ]
  const sum = total?.tokens ?? 0
  const head = zh
    ? ['配置', '尝试', 'token', '缓存命中', '输出 TPS', '中位用时', '费用', '每次尝试']
    : ['Configuration', 'Attempts', 'Tokens', 'Cache hits', 'Output TPS', 'Median time', 'Cost', 'Per attempt']
  return (
    <section className="index" data-anchor="usage">
      <div className="hatb-heading">
        <h2>{zh ? '用量与费用' : 'Usage and cost'}</h2>
        <span>{zh ? 'API 费用估算' : 'Estimated API cost'}</span>
      </div>
      {total && (
        <dl className="hatb-figures">
          <div><dt>{zh ? '合计' : 'Total'}</dt><dd>{money(total.cost, currency)}<small>{currency}</small></dd></div>
          <div><dt>{zh ? '已用 token' : 'Tokens used'}</dt><dd>{short(total.tokens)}</dd></div>
          <div><dt>{zh ? '输出 TPS' : 'Output TPS'}</dt><dd>{total.tps === undefined ? '—' : Math.round(total.tps).toLocaleString('en-US')}<small>tok/s</small></dd></div>
          <div><dt>{zh ? '每次尝试中位用时' : 'Median time per attempt'}</dt><dd>{duration(total.seconds)}</dd></div>
        </dl>
      )}
      {total && sum > 0 && (
        <div className="hatb-split">
          <div className="hatb-split-bar" aria-hidden="true">
            {total.split.map((n, i) => <i key={parts[i].key} data-part={parts[i].key} style={{ width: (100 * (n ?? 0)) / sum + '%' }} />)}
          </div>
          <ul>
            {total.split.map((n, i) => (
              <li key={parts[i].key} data-part={parts[i].key}>
                <span>{parts[i].label}</span>
                <b>{n === undefined ? '—' : n.toLocaleString('en-US')}</b>
                <small>{n === undefined ? '' : Math.round((100 * n) / sum) + '%'}</small>
              </li>
            ))}
            <li><span>{zh ? '输入缓存命中率' : 'Input cache hit rate'}</span><b>{percent(total.hit)}</b></li>
          </ul>
        </div>
      )}
      {price && (
        <p className="hatb-price">
          {price.label && <>{price.label[lang] ?? price.label.en ?? price.label.zh} · </>}
          {zh ? '每百万 token' : 'Per million tokens'} · {zh ? '缓存命中' : 'cache hit'} {money(price.rates[0], currency)}，{zh ? '未命中' : 'cache miss'} {money(price.rates[1], currency)}，{zh ? '输出' : 'output'} {money(price.rates[2], currency)}
          {price.url && <> · <a href={price.url} target="_blank" rel="noopener noreferrer">{zh ? '价格页' : 'Pricing'} ↗</a></>}
        </p>
      )}
      {rows.length > 0 && (
        <table className="hatb-usage">
          <thead><tr>{head.map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.code + '@' + row.tier}>
                <th scope="row">{labels[row.code][lang]}<small>{row.tier}B</small></th>
                <td data-label={head[1]}>{row.attempts ?? '—'}</td>
                <td data-label={head[2]}>{short(row.tokens)}</td>
                <td data-label={head[3]}>{percent(row.hit)}</td>
                <td data-label={head[4]}>{row.tps === undefined ? '—' : Math.round(row.tps)}</td>
                <td data-label={head[5]}>{duration(row.seconds)}</td>
                <td data-label={head[6]}>{money(row.cost, currency)}</td>
                <td data-label={head[7]}>{money(row.perAttempt, currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}

// What the index is, said once above the charts; how it is worked out, on request.
function About({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  const facts = zh
    ? ['单位：百分点（pp）', '对照：在开发题上选出的较强单干方式', '区间：95% 置信区间', '实心点：Holm 校正后 p < 0.05']
    : ['Unit: percentage points (pp)', 'Baseline: the stronger solo setup, chosen on held-out tasks', 'Interval: 95% confidence', 'Filled dot: p < 0.05 after Holm']
  const steps = zh ? [
    <>所有配置用同一个模型、同一批题，在同一预算档下比较。预算分 0.5B、1B、2B 三档：<b>单干多次择优</b>和<b>中心派活</b>三档都跑，其余只跑 1B。每种配置每题至少跑 2 次。</>,
    <>对照不在测试题上选。先在另一组开发题上（每个任务集 6 道，1B 档）比较<b>单干</b>和<b>单干多次择优</b>，通过率高的就是这个任务集的对照，持平取单干；表头的「对照」写的就是它。0.5B 和 2B 两档没有单干，对照固定是单干多次择优。测试题只用来算 HATI。</>,
    <>通过率：每题先对几次尝试取平均，再对题取平均。HATI = 团队通过率 − 同档对照通过率，按题配对；跑了几档就再对各档取平均；单位是百分点。+5 表示每 100 题多解出 5 题。「全部」一列是两个任务集等权平均，不是把题混在一起算。</>,
    <>置信区间：配对 bootstrap 重抽 10,000 次。每个任务集内有放回地重抽题，每题内再重抽尝试，团队和对照用同一组题；取 2.5% 和 97.5% 分位作 95% 区间。p 值是双侧的，由重抽结果落在 0 两侧的比例得出。</>,
    <>同时比较好几种团队形式，偶然显著的机会会变多，所以 p 值做了 Holm 校正：「全部」一列把 6 种团队形式算作一组 6 个检验，各任务集的列把 6 种形式 × 2 个任务集算作一组 12 个检验。校正后 p &lt; 0.05 画成实心点，否则是空心点。</>,
  ] : [
    <>Every configuration uses the same model and the same tasks, compared at the same budget tier. There are three tiers, 0.5B, 1B and 2B: <b>Solo, best of several</b> and <b>Lead and workers</b> run at all three, the rest at 1B only. Each configuration makes at least 2 attempts per task.</>,
    <>The baseline is not chosen on the test tasks. On a separate set of development tasks (6 per family, at 1B), <b>Solo</b> and <b>Solo, best of several</b> are compared, and the one that passes more becomes that family's baseline, Solo on a tie; it is named under the family in each table. Solo only runs at 1B, so at 0.5B and 2B the baseline is always Solo, best of several. The test tasks are used only for HATI.</>,
    <>A pass rate averages each task's attempts, then the tasks. HATI = team pass rate − baseline pass rate at the same tier, paired task by task, averaged over the tiers the shape ran, in percentage points. +5 means 5 more tasks solved per 100. The All column weights the two families equally; it does not pool their tasks.</>,
    <>The interval comes from a paired bootstrap with 10,000 resamples: tasks are drawn with replacement within each family, then attempts within each task, the same tasks for team and baseline; the 2.5th and 97.5th percentiles make the 95% interval. p-values are two-sided, from the share of resamples on either side of 0.</>,
    <>With several team shapes compared at once, some would look significant by chance, so p-values are Holm-corrected: the All column treats the 6 team shapes as one family of 6 tests, the per-family columns 6 shapes × 2 families as one family of 12. A filled dot is p &lt; 0.05 after correction, a hollow one is not.</>,
  ]
  return (
    <section className="hatb-about" data-anchor="about">
      <p className="hatb-about-name"><b>HATI</b><span lang="en">Hyacine Agent Team Index</span></p>
      <p className="hatb-about-lede">
        {zh ? <>同一个模型、同样的 token 预算下，智能体团队比<b>最强的单干方式</b>平均多解出百分之几的任务。正数是团队更强，0 是打平。</>
          : <>How many more tasks, in percentage points, a team of agents solves than <b>the best solo setup</b> with the same model and token budget. Above 0 the team is ahead; 0 is a tie.</>}
      </p>
      <ul className="hatb-about-facts">{facts.map((fact) => <li key={fact}>{fact}</li>)}</ul>
      <details className="hatb-method">
        <summary>{zh ? '怎么算的' : 'How it is worked out'}</summary>
        <ol>{steps.map((step, i) => <li key={i}>{step}</li>)}</ol>
      </details>
    </section>
  )
}

// What each configuration is made of, and the research system its shape follows.
function Setups({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  return (
    <section className="index hatb-setups" data-anchor="setups">
      <div className="hatb-heading">
        <h2>{zh ? '八种配置' : 'The eight configurations'}</h2>
      </div>
      <p className="hatb-setups-lede">
        {zh ? <>全部是自研的 HATB 编排：每个角色都是一个 <a href="https://github.com/anthropics/claude-code" target="_blank" rel="noopener noreferrer">Claude Code</a> 2.1.340 的无界面进程，所有角色用同一个模型，子智能体不能再派子智能体，评测跑在 <a href="https://github.com/harbor-framework/harbor" target="_blank" rel="noopener noreferrer">Harbor</a> 上。团队结构参考公开的自动科研系统，但没有运行这些系统的代码。</>
          : <>All eight run on our own HATB harness: every role is a headless <a href="https://github.com/anthropics/claude-code" target="_blank" rel="noopener noreferrer">Claude Code</a> 2.1.340 process, all roles use the same model, subagents cannot start subagents of their own, and the tasks run on <a href="https://github.com/harbor-framework/harbor" target="_blank" rel="noopener noreferrer">Harbor</a>. The team structures follow published automated-research systems; none of their code is run.</>}
      </p>
      <dl>
        {configs.map((code) => {
          const { basis, how, refs } = setups[code]
          return (
            <div key={code}>
              <dt>{labels[code][lang]}<span>{basis[lang]}</span></dt>
              <dd>
                {how[lang]}
                {refs.length > 0 && (
                  <span className="hatb-refs">
                    {refs.map((ref) => (
                      <a key={ref.url} href={ref.url} target="_blank" rel="noopener noreferrer">{ref.name} ↗</a>
                    ))}
                  </span>
                )}
              </dd>
            </div>
          )
        })}
      </dl>
    </section>
  )
}

const clock = (epoch: number) => {
  const d = new Date(epoch * 1000)
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

// Speed, spend and the attempts under way, as the benchmark pages show them live.
function LiveView({ live, connected, lang, panels }: { live: Live; connected: boolean; lang: Language; panels: Panel[] }) {
  const zh = lang === 'zh'
  const now = live.now ?? Date.now() / 1000
  const series = (live.speed?.series ?? []).filter(([t, v]) => Number.isFinite(t) && Number.isFinite(v) && v >= 0)
  const top = Math.max(1, ...series.map(([, v]) => v))
  const step = 10 ** Math.floor(Math.log10(top))
  const ceiling = Math.ceil(top / step) * step
  const start = series[0]?.[0] ?? now - 1800
  const span = Math.max(60, now - start)
  const x = (t: number) => ((t - start) / span) * 100
  const y = (v: number) => 100 - (v / ceiling) * 100
  const path = series.map(([t, v], i) => (i ? 'L' : 'M') + x(t).toFixed(2) + ' ' + y(v).toFixed(2)).join(' ')
  const ticks = [0, 1, 2].map((i) => start + (span * i) / 2)
  const tps = live.speed?.tps
  const active = live.speed?.active
  // Attempts outside the test grid say which preparation step they belong to.
  const stage: Record<string, string> = zh ? { cal: '校准', calibrate: '校准', dev: '选对照' } : { cal: 'calibration', calibrate: 'calibration', dev: 'baseline' }
  const familyName = (key?: string) => panels.find((p) => p.key === key)?.name ?? key ?? '—'
  const rows = (live.running ?? []).filter((r) => r && typeof r.config === 'string')
    .sort((a, b) => (a.started ?? 0) - (b.started ?? 0))
  return (
    <div className="hatb-live" data-stale={live.stale || !connected ? '' : undefined}>
      <div className="hatb-live-speed">
        <div className="hatb-live-head">
          <span>{zh ? '输出 TPS' : 'Output TPS'}</span>
          <small>{live.stale || !connected ? (zh ? '连接中断，显示的是最后一次数据' : 'Disconnected, showing the last data')
            : active == null ? '' : zh ? `${active} 个请求正在生成` : `${active} request${active === 1 ? '' : 's'} generating`}</small>
        </div>
        <b>{tps === undefined || !Number.isFinite(tps) ? '—' : Math.round(tps).toLocaleString('en-US')}<small>tok/s</small></b>
        <div className="hatb-live-chart">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <line x1="0" x2="100" y1="100" y2="100" stroke="var(--rule)" vectorEffect="non-scaling-stroke" />
            {path && <path d={path} fill="none" stroke="var(--violet)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />}
          </svg>
          <div className="hatb-live-y"><span>{ceiling.toLocaleString('en-US')}</span><span>0</span></div>
          <div className="hatb-live-x">{ticks.map((t) => <span key={t}>{clock(t)}</span>)}</div>
        </div>
      </div>
      <div className="hatb-live-cost">
        <span>{zh ? '已花费' : 'Spent so far'}</span>
        <b>{money(live.cost?.usd)}<small>USD</small></b>
        <small>{zh ? '按公开价格估算' : 'At the public list price'}</small>
      </div>
      <div className="hatb-live-runs">
        <div className="hatb-live-head">
          <span>{zh ? '运行中的尝试' : 'Attempts running'}</span>
          <small>{rows.length}</small>
        </div>
        {rows.length ? (
          <table className="hatb-usage hatb-running">
            <thead><tr>{(zh ? ['配置', '任务集', '题目', '用时', '步数', '花费'] : ['Configuration', 'Family', 'Task', 'Time', 'Steps', 'Cost']).map((h) => <th scope="col" key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((r, i) => {
                const code = r.config as Config
                return (
                  <tr key={(r.task ?? '') + r.config + i}>
                    <th scope="row">{labels[code]?.[lang] ?? r.config}<small>{r.tier != null ? r.tier + 'B' : stage[r.part ?? ''] ?? ''}</small></th>
                    <td>{familyName(r.family)}</td>
                    <td className="hatb-task">{r.task ?? '—'}</td>
                    <td>{r.started ? duration(now - r.started) : '—'}</td>
                    <td>{r.steps ?? '—'}</td>
                    <td>{money(r.cost)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        ) : <p className="hatb-live-empty">{zh ? '暂无运行中的尝试' : 'Nothing running right now'}</p>}
      </div>
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useLanguage, type Language } from '@/lib/language'
import { configs, labels, setups, teams, useHatb, type Live, type Config, type Costs, type Gains, type Panel, type Point } from '@/site/hatb-data'
import { extent, signed, Whisker } from '@/site/hatb-forest'
import { Arrow } from '@/site/marks'
import { SectionNav, useSection } from '@/site/section-nav'
import { Shell } from '@/site/shell'

export function HatbPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'
  const { models, sample, tasks, placeholder, live, connected } = useHatb(true)
  const [selection, setSelection] = useState('')
  const [view, setView] = useState('all')
  const model = models.find(({ id }) => id === selection) ?? models[0]
  const { panels, pooled, all, divisibility, progress, usage } = model
  const columns = [...panels.map(({ name, gains }) => ({ name, gains })), { name: zh ? '全部' : 'All', gains: pooled }]
  const views = [...panels, { ...all, name: zh ? '全部' : 'All' }]
  const shown = views.find(({ key }) => key === view) ?? views.at(-1)!
  const hasDivisibility = divisibility.some(({ gains }) => gains.some(Boolean))
  const hasRuns = progress.rows.length > 0 || !!live
  const hasUsage = !!usage.total || usage.rows.length > 0
  const sections = [
    { id: 'about', zh: 'HATI 是什么', en: 'What HATI is' },
    { id: 'families', zh: '各任务集的 HATI', en: 'HATI by family' },
    { id: 'cost', zh: '通过率与费用', en: 'Pass rate and cost' },
    ...(hasDivisibility ? [{ id: 'divisibility', zh: '按可拆分性', en: 'By divisibility' }] : []),
    { id: 'setups', zh: '八种配置', en: 'Configurations' },
    ...(hasRuns ? [{ id: 'progress', zh: '运行进度', en: 'Progress' }] : []),
    ...(hasUsage ? [{ id: 'usage', zh: '用量与费用', en: 'Usage and cost' }] : []),
  ]
  const current = useSection(sections.map(({ id }) => id))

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
            {zh ? 'HATB 探查智能体团队能把模型的能力上限推高多少，同时报告解题率和每题成本。题目取自 Terminal-Bench 和 ScienceAgentBench 中偏科研的部分。'
              : 'HATB probes how far a team of agents can push a model past what it reaches on its own, reporting the solve rate and the cost per task alongside. The tasks are the research-leaning parts of Terminal-Bench and ScienceAgentBench.'}
          </p>
          {!(progress.total.planned && progress.total.done >= progress.total.planned) && (
            <p className="hatb-notice">
              <b>{zh ? '仍在运行' : 'Still running'}</b>
              {zh
                ? <>{progress.total.planned ? `已完成 ${progress.total.done} / ${progress.total.planned}。` : ''}下面的数字会随运行变化，现阶段可能不准确。HATB 跑完后开源。</>
                : <>{progress.total.planned ? `${progress.total.done} of ${progress.total.planned} done. ` : ''}The figures below move as the run goes on and may be wrong for now. HATB will be open-sourced when the run finishes.</>}
            </p>
          )}
          <div className="hatb-facts">
            <span>{model.name}</span>
            <span>{tasks ?? '—'} {zh ? '项任务' : 'tasks'}</span>
            <span>{configs.length} {zh ? '种配置' : 'configurations'}</span>
          </div>
          {models.length > 1 && (
            <div className="hatb-models">
              <GlassTabs aria-label={zh ? '模型' : 'Model'} value={model.id} onValueChange={setSelection}
                options={models.map(({ name, id }) => ({ label: name, value: id }))} />
            </div>
          )}
        </header>

        <div className="sectioned">
        <SectionNav sections={sections} current={current} lang={lang} />
        <div>
        <About lang={lang} />

        <Forest title={zh ? '各任务集的 HATI' : 'HATI by task family'} anchor="families" columns={columns} costs={all.costs} lang={lang} />

        <section className="index" id="cost" data-anchor="cost">
          <div className="hatb-heading">
            <h2>{zh ? '通过率与每题费用' : 'Pass rate vs. cost per task'}</h2>
            <span>{zh ? '每次尝试的平均费用（对数刻度）· 通过率' : 'Mean cost per attempt (log scale) · Pass rate'}</span>
          </div>
          <div className="hatb-models">
            <GlassTabs aria-label={zh ? '任务集' : 'Task family'} value={shown.key} onValueChange={setView}
              options={views.map(({ key, name }) => ({ label: name, value: key }))} />
          </div>
          <Scatter points={shown.points} lang={lang} />
          <ul className="hatb-legend hatb-legend-dots">
            <li style={{ color: 'var(--ink)' }}><i />{zh ? '单干方式' : 'Solo setups'}</li>
            <li style={{ color: 'var(--violet)' }}><i />{zh ? '团队形式' : 'Team shapes'}</li>
          </ul>
        </section>

        {hasDivisibility && (
          <Forest title={zh ? '按可拆分性分组的增益' : 'Gain by divisibility'} anchor="divisibility" lang={lang}
            columns={divisibility.map(({ key, gains }) => ({ name: labels[key][lang], gains }))} />
        )}

        <Setups lang={lang} />

        {hasRuns && <Runs progress={progress} panels={panels} lang={lang} live={live} connected={connected} />}

        {hasUsage && <UsageSection usage={usage} lang={lang} />}
        </div>
        </div>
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

function Forest({ title, anchor, columns, costs, lang }: {
  title: string; anchor: string; columns: { name: string; solo?: string; gains: Gains }[]; costs?: Costs; lang: Language
}) {
  const zh = lang === 'zh'
  const heads = zh ? ['每题费用', '单干的几倍'] : ['Cost per task', '× Solo cost']
  const values = columns.flatMap(({ gains }) => gains)
  const limit = extent(values)
  const hasValues = values.some(Boolean)
  const ticks = [-2, -1, 0, 1, 2].map((i) => {
    if (!hasValues) return '—'
    const magnitude = Number((Math.abs(i) * limit / 2).toPrecision(3))
    return (i < 0 ? '−' : i > 0 ? '+' : '') + magnitude
  })
  return (
    <section className="index" id={anchor} data-anchor={anchor}>
      <div className="hatb-heading">
        <h2>{title}</h2>
        <span>HATI (pp) · 95% CI · {zh ? '越高越好' : 'Higher is better'} {values.some((v) => v?.p_holm != null) && <b>● Holm p &lt; 0.05</b>}</span>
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
            {costs && <>
              <th scope="col" className="hatb-num">{heads[0]}<small>{zh ? '单干' : 'Solo'} {money(costs.solo)}</small></th>
              <th scope="col" className="hatb-num">{heads[1]}<small>{zh ? '全部题目' : 'All tasks'}</small></th>
            </>}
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
              {costs && <>
                <td className="hatb-num" data-label={heads[0]}>{money(costs.teams[i].cost)}</td>
                <td className="hatb-num" data-label={heads[1]}>{costs.teams[i].ratio ? costs.teams[i].ratio.toFixed(1) + '×' : '—'}</td>
              </>}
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

function usd(value: number) {
  return '$' + Number(value.toPrecision(2))
}

function Axis({ ticks }: { ticks: string[] }) {
  return <div className="hatb-axis">{ticks.map((label, i) => <span key={i}>{label}</span>)}</div>
}

// Names short enough to sit beside a point.
const nick: Partial<Record<Config, { zh: string; en: string }>> = {
  F5: { zh: '共享世界模型', en: 'Shared world model' },
}

// Pass rate against what an attempt costs, one point per configuration.
function Scatter({ points, lang }: { points: Point[]; lang: Language }) {
  const zh = lang === 'zh'
  const height = 300
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(800)
  useEffect(() => {
    const node = box.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  // The cost axis: log scale with some room either side, ticks at 1, 2 and 5 of each decade.
  const costs = points.map((p) => p.cost)
  const low = costs.length ? Math.min(...costs) / 1.35 : 0.01
  const high = costs.length ? Math.max(...costs) * 1.35 : 1
  const ticks: number[] = []
  for (let decade = 10 ** Math.floor(Math.log10(low)); decade <= high; decade *= 10) {
    for (const f of [1, 2, 5]) if (f * decade >= low && f * decade <= high) ticks.push(Number((f * decade).toPrecision(2)))
  }
  const x = (cost: number) => (width * Math.log(cost / low)) / Math.log(high / low)
  const y = (rate: number) => (1 - rate) * height
  const name = (code: Config) => (nick[code] ?? labels[code])[lang]
  // Each label goes beside its point, at the first spot that overlaps nothing placed so far.
  const taken = points.map((p) => ({ l: x(p.cost) - 6, r: x(p.cost) + 6, t: y(p.rate) - 6, b: y(p.rate) + 6 }))
  const marks = [...points].sort((a, b) => b.rate - a.rate).map((p) => {
    const px = x(p.cost), py = y(p.rate)
    const text = name(p.code)
    const w = [...text].reduce((sum, ch) => sum + (ch.charCodeAt(0) > 0x2e80 ? 13 : 7.2), 0)
    const spots = [
      { tx: px + 10, ty: py, anchor: 'start' },
      { tx: px - 10, ty: py, anchor: 'end' },
      { tx: px, ty: py - 15, anchor: 'middle' },
      { tx: px, ty: py + 16, anchor: 'middle' },
      { tx: px + 7, ty: py - 13, anchor: 'start' },
      { tx: px + 7, ty: py + 14, anchor: 'start' },
      { tx: px - 7, ty: py - 13, anchor: 'end' },
      { tx: px - 7, ty: py + 14, anchor: 'end' },
      { tx: px, ty: py - 30, anchor: 'middle' },
      { tx: px, ty: py + 32, anchor: 'middle' },
    ] as const
    const rect = (s: typeof spots[number]) => {
      const l = s.anchor === 'start' ? s.tx : s.anchor === 'end' ? s.tx - w : s.tx - w / 2
      return { l, r: l + w, t: s.ty - 8, b: s.ty + 8 }
    }
    const fits = (s: typeof spots[number]) => {
      const a = rect(s)
      return a.l >= -40 && a.r <= width + 30 && !taken.some((o) => a.l < o.r && o.l < a.r && a.t < o.b && o.t < a.b)
    }
    const spot = spots.find(fits) ?? spots[px > width * 0.7 ? 1 : 0]
    taken.push(rect(spot))
    return { ...p, px, py, text, spot }
  })
  return (
    <div className="hatb-line hatb-scatter" ref={box}>
      <svg height={height + 26} width="100%" role="img" aria-label={zh ? '通过率与每题费用' : 'Pass rate vs. cost per task'}>
        <desc>{points.map((p) => name(p.code) + ' ' + money(p.cost) + ' / ' + (p.rate * 100).toFixed(1) + '%').join(' · ')}</desc>
        {[0, 25, 50, 75, 100].map((pct) => (
          <g key={pct} transform={`translate(0 ${y(pct / 100)})`}>
            <line x2="100%" stroke="var(--rule)" />
            <text x="-10" y="4" textAnchor="end" fill="var(--muted)">{pct}%</text>
          </g>
        ))}
        {points.length > 0 && ticks.map((t) => (
          <g key={t} transform={`translate(${x(t)} 0)`}>
            <line y2={height} stroke="var(--rule)" strokeDasharray="2 4" />
            <text y={height + 20} textAnchor="middle" fill="var(--muted)">{usd(t)}</text>
          </g>
        ))}
        {marks.map((p) => (
          <g key={p.code} color={p.code.startsWith('S') ? 'var(--ink)' : 'var(--violet)'}>
            <circle cx={p.px} cy={p.py} r="5" fill="currentColor">
              <title>{labels[p.code][lang]} · {money(p.cost)} · {(p.rate * 100).toFixed(1)}%</title>
            </circle>
            <text x={p.spot.tx} y={p.spot.ty + 4} textAnchor={p.spot.anchor} fill="currentColor">{p.text}</text>
          </g>
        ))}
        {!points.length && <text x="50%" y={height / 2} textAnchor="middle" fill="var(--muted)">{zh ? '测试结果出来后显示' : 'Shown once test results come in'}</text>}
      </svg>
    </div>
  )
}

function stamp(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

type Progress = ReturnType<typeof useHatb>['models'][number]['progress']

// Tasks finished out of planned, per configuration and family.
function Runs({ progress, panels, lang, live, connected }: { progress: Progress; panels: Panel[]; lang: Language; live?: Live; connected: boolean }) {
  const zh = lang === 'zh'
  const { rows, total, updated } = progress
  const share = (done: number, planned: number) => (planned ? (100 * done) / planned : 0)
  return (
    <section className="index" id="progress" data-anchor="progress">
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
      <table className="hatb-progress">
        <thead>
          <tr>
            <th scope="col">{zh ? '配置' : 'Configuration'}</th>
            {panels.map(({ key, name }) => <th scope="col" key={key}><FamilyName name={name} /></th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ code, cells }) => (
            <tr key={code}>
              <th scope="row">{labels[code][lang]}</th>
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
    ? ['配置', '尝试', '通过率', 'token', '单路生成 TPS', '费用', '每次尝试', '每解出一题']
    : ['Configuration', 'Attempts', 'Pass rate', 'Tokens', 'Generation TPS per request', 'Cost', 'Per attempt', 'Per solve']
  return (
    <section className="index" id="usage" data-anchor="usage">
      <div className="hatb-heading">
        <h2>{zh ? '用量与费用' : 'Usage and cost'}</h2>
        <span>{zh ? 'API 费用估算' : 'Estimated API cost'}</span>
      </div>
      {total && (
        <dl className="hatb-figures">
          <div><dt>{zh ? '合计' : 'Total'}</dt><dd>{money(total.spent, currency)}<small>{currency}</small>{total.running ? <small>{zh ? `+${total.running} 在跑` : `+${total.running} running`}</small> : null}</dd></div>
          <div><dt>{zh ? '已用 token' : 'Tokens used'}</dt><dd>{short(total.tokens)}</dd></div>
          <div><dt>{zh ? '单路生成 TPS' : 'Generation TPS per request'}</dt><dd>{total.tps === undefined ? '—' : Math.round(total.tps).toLocaleString('en-US')}<small>tok/s</small></dd></div>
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
              <tr key={row.code}>
                <th scope="row">{labels[row.code][lang]}</th>
                <td data-label={head[1]}>{row.attempts ?? '—'}</td>
                <td data-label={head[2]}>{percent(row.rate)}</td>
                <td data-label={head[3]}>{short(row.tokens)}</td>
                <td data-label={head[4]}>{row.tps === undefined ? '—' : Math.round(row.tps)}</td>
                <td data-label={head[5]}>{money(row.spent, currency)}{row.running ? <small>{zh ? `+${row.running} 在跑` : `+${row.running} running`}</small> : null}</td>
                <td data-label={head[6]}>{money(row.perAttempt, currency)}</td>
                <td data-label={head[7]}>{money(row.perSolve, currency)}</td>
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
    ? ['单位：百分点（pp）', '对照：单干', '费用：按公开 API 价格估算', '区间：95% 置信区间', '实心点：Holm 校正后 p < 0.05']
    : ['Unit: percentage points (pp)', 'Baseline: Solo', 'Cost: at the public API price', 'Interval: 95% confidence', 'Filled dot: p < 0.05 after Holm']
  const steps = zh ? [
    <>所有配置用同一个模型、同一批题，都不设 token 上限：智能体自己交卷，或者撞上时限才结束。请求在上游要排队，所以时限放宽到题目原定的 3 倍：Terminal-Bench-Science 24 小时，ScienceAgentBench 3 小时。8 种配置 × 48 道测试题（每个任务集 24 道）× 每题 2 次，共 768 次尝试。</>,
    <>通过率：每题先对 2 次尝试取平均，再对题取平均。HATI = 团队通过率 − <b>单干</b>通过率，按题配对，单位是百分点；+5 表示每 100 题多解出 5 题。「全部」一列是两个任务集等权平均，不是把题混在一起算。<b>单干多次择优</b>不算 HATI，只是图上的一个对比点。</>,
    <>费用：每次尝试用掉的 token 按模型的公开 API 价格折成美元，输入分命中缓存和未命中，输出单算。每题费用是每次尝试的平均费用；「单干的几倍」是团队的每题费用除以单干的，两者用同一批题。</>,
    <>置信区间：配对 bootstrap 重抽 10,000 次。每个任务集内有放回地重抽题，每题内再重抽尝试，团队和单干用同一组题；取 2.5% 和 97.5% 分位作 95% 区间。p 值是双侧的，由重抽结果落在 0 两侧的比例得出。</>,
    <>同时比较好几种团队形式，偶然显著的机会会变多，所以 p 值做了 Holm 校正：「全部」一列把 6 种团队形式算作一组 6 个检验，各任务集的列把 6 种形式 × 2 个任务集算作一组 12 个检验。校正后 p &lt; 0.05 画成实心点，否则是空心点。</>,
  ] : [
    <>Every configuration uses the same model and the same tasks, with no token limit: an attempt ends when the agents hand in, or when it reaches the time limit. Requests queue at the provider, so the limit is three times the task's own: 24 hours for Terminal-Bench-Science, 3 hours for ScienceAgentBench. 8 configurations × 48 test tasks (24 per family) × 2 attempts each make 768 attempts.</>,
    <>A pass rate averages each task's 2 attempts, then the tasks. HATI = team pass rate − <b>Solo</b> pass rate, paired task by task, in percentage points; +5 means 5 more tasks solved per 100. The All column weights the two families equally; it does not pool their tasks. <b>Solo, best of several</b> gets no HATI; it is one more point on the chart.</>,
    <>Cost: the tokens of each attempt are priced at the model's public API rates, input split into cache hits and misses, output on its own. Cost per task is the mean cost of an attempt; "× Solo cost" divides a team's cost per task by Solo's, on the same tasks.</>,
    <>The interval comes from a paired bootstrap with 10,000 resamples: tasks are drawn with replacement within each family, then attempts within each task, the same tasks for team and Solo; the 2.5th and 97.5th percentiles make the 95% interval. p-values are two-sided, from the share of resamples on either side of 0.</>,
    <>With several team shapes compared at once, some would look significant by chance, so p-values are Holm-corrected: the All column treats the 6 team shapes as one family of 6 tests, the per-family columns 6 shapes × 2 families as one family of 12. A filled dot is p &lt; 0.05 after correction, a hollow one is not.</>,
  ]
  return (
    <section className="hatb-about" id="about" data-anchor="about">
      <p className="hatb-about-name"><b>HATI</b><span lang="en">Hyacine Agent Team Index</span></p>
      <p className="hatb-about-lede">
        {zh ? <>同一个模型、不设 token 上限，智能体团队比<b>单干</b>平均多解出百分之几的任务。正数是团队更强，0 是打平。旁边列出每题费用，看这份增益花了单干几倍的钱。</>
          : <>How many more tasks, in percentage points, a team of agents solves than <b>a single agent</b> with the same model and no token limit. Above 0 the team is ahead; 0 is a tie. Beside it, the cost per task shows how many times Solo's cost the gain took.</>}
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
    <section className="index hatb-setups" id="setups" data-anchor="setups">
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
  const speed = live.speed ?? {}
  const hasTotal = typeof speed.total === 'number' && Number.isFinite(speed.total)
  const series = ((hasTotal ? speed.total_series : speed.series) ?? []).filter(([t, v]) => Number.isFinite(t) && Number.isFinite(v) && v >= 0)
  const top = Math.max(1, ...series.map(([, v]) => v))
  const step = 10 ** Math.floor(Math.log10(top))
  const ceiling = Math.ceil(top / step) * step
  const start = series[0]?.[0] ?? now - 1800
  const span = Math.max(60, now - start)
  const x = (t: number) => ((t - start) / span) * 100
  const y = (v: number) => 100 - (v / ceiling) * 100
  const path = series.map(([t, v], i) => (i ? 'L' : 'M') + x(t).toFixed(2) + ' ' + y(v).toFixed(2)).join(' ')
  const ticks = [0, 1, 2].map((i) => start + (span * i) / 2)
  const tps = speed.tps
  const shown = hasTotal ? speed.total : tps
  const perStream = tps === undefined || !Number.isFinite(tps) ? '' : (zh ? `单路 ${Math.round(tps)} tok/s` : `${Math.round(tps)} tok/s per request`)
  const status = hasTotal
    ? [speed.generating != null && (zh ? `${speed.generating} 个在生成` : `${speed.generating} generating`),
       speed.queued != null && (zh ? `${speed.queued} 个在排队` : `${speed.queued} queued`), perStream].filter(Boolean).join(' · ')
    : speed.active == null ? '' : zh ? `${speed.active} 个请求在途` : `${speed.active} request${speed.active === 1 ? '' : 's'} in flight`
  const familyName = (key?: string) => panels.find((p) => p.key === key)?.name ?? key ?? '—'
  const rows = (live.running ?? []).filter((r) => r && typeof r.config === 'string')
    .sort((a, b) => (a.started ?? 0) - (b.started ?? 0))
  return (
    <div className="hatb-live" data-stale={live.stale || !connected ? '' : undefined}>
      <div className="hatb-live-speed">
        <div className="hatb-live-head">
          <span>{hasTotal ? (zh ? '总输出 TPS' : 'Total output TPS') : (zh ? '单路输出 TPS' : 'Output TPS per request')}</span>
          <small>{live.stale || !connected ? (zh ? '连接中断，显示的是最后一次数据' : 'Disconnected, showing the last data') : status}</small>
        </div>
        <b>{shown === undefined || !Number.isFinite(shown) ? '—' : Math.round(shown).toLocaleString('en-US')}<small>tok/s</small></b>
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
                    <th scope="row">{labels[code]?.[lang] ?? r.config}</th>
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

import { useEffect, useState } from 'react'

export const teams = ['F1', 'F2', 'F3', 'F4', 'F5', 'F6'] as const
export const configs = ['S0', 'S1', ...teams] as const
const series = ['S1', 'F1'] as const
const run = /^(S[01]|F[1-6])@([\d.]+)(?:\/(.+))?$/
const classes = ['parallel', 'sequential', 'tool'] as const

export const labels = {
  S0: { zh: '单干', en: 'Solo' },
  S1: { zh: '单干多次择优', en: 'Solo, best of several' },
  F1: { zh: '中心派活', en: 'Lead and workers' },
  F2: { zh: '固定角色接力', en: 'Relay of fixed roles' },
  F3: { zh: '生成、评审、排名', en: 'Generate, review, rank' },
  F4: { zh: '实验树搜索', en: 'Experiment tree search' },
  F5: { zh: '并行探索与共享世界模型', en: 'Parallel exploration, shared world model' },
  F6: { zh: '对等团队', en: 'Peer team' },
  parallel: { zh: '可并行', en: 'Parallel' },
  sequential: { zh: '顺序', en: 'Sequential' },
  tool: { zh: '工具密集', en: 'Tool-heavy' },
}

// Where a line has little room (the index entry), the longest name has a shorter form.
export const brief: Partial<Record<keyof typeof labels, { zh: string; en: string }>> = {
  F5: { zh: '并行探索与共享世界模型', en: 'Shared world model' },
}

type Team = typeof teams[number]
export type Config = typeof configs[number]
export type Estimate = { hati: number; ci95: [number, number]; p_holm?: number }
type Breakdown = Partial<Estimate> & {
  families?: Record<string, Estimate>
  divisibility?: Record<string, Estimate>
}
type Metrics = Record<string, number | null>
// How far the runs have got: per `<config>@<tier>/<family>`, tasks finished out of planned.
type Progress = { updated?: string; runs?: Record<string, { done?: number; planned?: number }> }
// Tokens, speed and cost at the model's public API price, per `<config>@<tier>` and in total.
type Spend = {
  attempts?: number
  tokens?: { output?: number; input_miss?: number; input_hit?: number }
  cost?: number
  tps?: number
  seconds_median?: number
}
type Usage = {
  price?: { currency?: string; label?: { zh?: string; en?: string }; url?: string; per_million?: { input_hit?: number; input_miss?: number; output?: number } }
  total?: Spend
  runs?: Record<string, Spend>
}
type Model = {
  name?: string
  solo_choice?: Record<string, string>
  hati?: Partial<Record<Team, Breakdown>>
  pass_rates?: Metrics
  mean_spend?: Metrics
  spend_per_solve?: Metrics
  progress?: Progress
  usage?: Usage
}
type Results = {
  sample?: boolean
  families?: Record<string, string>
  tiers?: number[]
  n_tasks?: Record<string, number>
  models: Record<string, Model>
}

export type Gains = (Estimate | undefined)[]
type Point = { spend: number; rate: number; tier: number }

function estimate(value?: Partial<Estimate>): Estimate | undefined {
  if (value?.hati != null && Number.isFinite(value.hati) && value.ci95?.length === 2 && value.ci95.every(Number.isFinite)) {
    return { hati: value.hati, ci95: value.ci95, p_holm: value.p_holm }
  }
}

function positive(value?: number | null) {
  return value != null && Number.isFinite(value) && value > 0 ? value : undefined
}

// Older results only identify families and budget multipliers in the metric keys.
function dimensions(data: Results) {
  const families = new Set(Object.keys(data.families ?? data.n_tasks ?? {}))
  const tiers = new Set(data.tiers)
  for (const model of Object.values(data.models)) {
    for (const family of Object.keys(model.solo_choice ?? {})) families.add(family)
    for (const team of teams) {
      for (const family of Object.keys(model.hati?.[team]?.families ?? {})) families.add(family)
    }
    for (const metrics of [model.pass_rates, model.mean_spend, model.spend_per_solve, model.progress?.runs]) {
      for (const key of Object.keys(metrics ?? {})) {
        const match = run.exec(key)
        if (!match) continue
        if (!data.tiers && positive(Number(match[2]))) tiers.add(Number(match[2]))
        if (match[3]) families.add(match[3])
      }
    }
  }
  return { families: [...families], tiers: [...tiers].sort((a, b) => a - b) }
}

function count(value?: number) {
  return value != null && Number.isFinite(value) && value >= 0 ? value : undefined
}

// One row per configuration and budget tier that has runs, in the order of `configs`.
function readProgress(progress: Progress | undefined, families: string[]) {
  const keys = new Map<string, { code: Config; tier: number }>()
  for (const key of Object.keys(progress?.runs ?? {})) {
    const match = run.exec(key)
    if (match && match[3]) keys.set(match[1] + '@' + match[2], { code: match[1] as Config, tier: Number(match[2]) })
  }
  const rows = [...keys.values()]
    .sort((a, b) => configs.indexOf(a.code) - configs.indexOf(b.code) || a.tier - b.tier)
    .map(({ code, tier }) => ({
      code, tier,
      cells: families.map((family) => {
        const cell = progress?.runs?.[code + '@' + tier + '/' + family]
        const planned = count(cell?.planned)
        return planned ? { done: Math.min(count(cell?.done) ?? 0, planned), planned } : undefined
      }),
    }))
  const cells = rows.flatMap(({ cells }) => cells.filter((cell) => cell !== undefined))
  const total = cells.reduce((sum, { done, planned }) => ({ done: sum.done + done, planned: sum.planned + planned }), { done: 0, planned: 0 })
  const updated = progress?.updated && !Number.isNaN(Date.parse(progress.updated)) ? new Date(progress.updated) : undefined
  return { rows, total, updated }
}

function readSpend(spend?: Spend) {
  if (!spend) return undefined
  const parts = [count(spend.tokens?.output), count(spend.tokens?.input_miss), count(spend.tokens?.input_hit)]
  const tokens = parts.every((n) => n === undefined) ? undefined : parts.reduce<number>((a, b) => a + (b ?? 0), 0)
  const attempts = count(spend.attempts)
  const cost = count(spend.cost)
  const input = (parts[1] ?? 0) + (parts[2] ?? 0)
  return {
    attempts, tokens, cost,
    split: parts,
    hit: parts[2] !== undefined && input > 0 ? parts[2] / input : undefined,
    perAttempt: cost !== undefined && attempts ? cost / attempts : undefined,
    tps: count(spend.tps),
    seconds: count(spend.seconds_median),
  }
}

function readUsage(usage?: Usage) {
  const rows = Object.entries(usage?.runs ?? {}).flatMap(([key, spend]) => {
    const match = run.exec(key)
    const read = readSpend(spend)
    return match && !match[3] && read ? [{ code: match[1] as Config, tier: Number(match[2]), ...read }] : []
  }).sort((a, b) => configs.indexOf(a.code) - configs.indexOf(b.code) || a.tier - b.tier)
  const price = usage?.price
  const rates = price?.per_million
  return {
    rows,
    total: readSpend(usage?.total),
    price: rates && [rates.input_hit, rates.input_miss, rates.output].some((n) => count(n) !== undefined) ? {
      currency: price?.currency ?? 'USD',
      label: price?.label,
      url: price?.url && /^https:\/\//.test(price.url) ? price.url : undefined,
      rates: [count(rates.input_hit), count(rates.input_miss), count(rates.output)],
    } : undefined,
  }
}

function readResults(data: Results) {
  const { families, tiers } = dimensions(data)
  const counts = families.map((family) => data.n_tasks?.[family])
  const tasks = counts.length && counts.every((n): n is number => Number.isFinite(n))
    ? counts.reduce((a, b) => a + b, 0) : undefined

  const models = Object.entries(data.models).map(([id, model]) => {
    const rows = teams.map((team) => model.hati?.[team])
    const pooled = rows.map(estimate)
    const divisibility = classes.map((key) => ({
      key, gains: rows.map((row) => estimate(row?.divisibility?.[key])),
    }))
    const panels = families.map((key) => ({
      key,
      name: data.families?.[key] ?? key,
      solo: model.solo_choice?.[key],
      gains: rows.map((row) => estimate(row?.families?.[key])),
      costs: configs.map((code) => positive(model.spend_per_solve?.[code + '@1/' + key])),
      lines: series.map((code) => ({
        code,
        points: tiers.flatMap((tier): Point[] => {
          const run = code + '@' + tier
          const familyRun = run + '/' + key
          const spend = positive(model.mean_spend?.[familyRun] ?? model.mean_spend?.[run])
          const rate = model.pass_rates?.[familyRun]
          return spend && rate != null && rate >= 0 && rate <= 1 ? [{ tier, spend, rate }] : []
        }),
      })),
    }))
    return { id, name: model.name ?? id, pooled, divisibility, panels, progress: readProgress(model.progress, families), usage: readUsage(model.usage) }
  })
  return { sample: data.sample === true, models, tasks, tiers }
}

export type Panel = ReturnType<typeof readResults>['models'][number]['panels'][number]
const placeholder = readResults({
  families: { tbsci: 'Terminal-Bench-Science 0.1', sab: 'ScienceAgentBench' },
  models: { '—': {} },
})
let request: Promise<typeof placeholder> | undefined

export function useHatb() {
  const [data, setData] = useState(placeholder)
  useEffect(() => {
    request ??= fetch('/research/hatb/hati.json')
      .then((response) => response.ok ? response.json() : Promise.reject(response.status))
      .then(readResults)
      .then((result) => result.models.length ? result : placeholder)
      .catch(() => placeholder)
    request.then(setData)
  }, [])
  return { ...data, placeholder: data === placeholder }
}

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

type Text = { zh: string; en: string }
type Link = { name: string; url: string }
// What each configuration is built from: every role is a Claude Code process in
// the in-house HATB harness; the team shapes follow published research systems.
export const setups: Record<Config, { basis: Text; how: Text; refs: Link[] }> = {
  S0: {
    basis: { zh: 'Claude Code', en: 'Claude Code' },
    how: { zh: '一个 Claude Code 进程独自完成，关闭子智能体。', en: 'One Claude Code process on its own, with subagents turned off.' },
    refs: [],
  },
  S1: {
    basis: { zh: 'Claude Code × 3，再挑一份', en: 'Claude Code × 3, then pick one' },
    how: {
      zh: '预算的 90% 平分给 3 个独立的 Claude Code 进程，各自做题；剩下 10% 给一个挑选进程，读三份结果、选一份交卷。',
      en: 'Three independent Claude Code processes split 90% of the budget; a fourth, with the last 10%, reads the three results and hands one in.',
    },
    refs: [],
  },
  F1: {
    basis: { zh: '参考 hub-and-spoke 结构', en: 'After hub-and-spoke' },
    how: {
      zh: '一个负责人用 Claude Code 自带的子智能体（Task 工具）派活，最多 3 个 worker 并行。',
      en: 'A lead hands out work through Claude Code\'s own subagents (the Task tool), with up to 3 workers in parallel.',
    },
    refs: [{ name: 'Multi-Agent Collaboration for Automated Research', url: 'https://arxiv.org/abs/2603.29632' }],
  },
  F2: {
    basis: { zh: '参考 Agent Laboratory', en: 'After Agent Laboratory' },
    how: {
      zh: '规划、实现、分析、审稿四个角色依次接力；审稿可以打回一次，由实现者返工。预算按规划 10%、实现 50%、分析 15%、审稿 10%、返工 15% 分配。',
      en: 'Planner, implementer, analyst and reviewer work in turn; the reviewer can send the work back once for the implementer to redo. The budget splits 10% planning, 50% implementation, 15% analysis, 10% review, 15% rework.',
    },
    refs: [{ name: 'Agent Laboratory', url: 'https://arxiv.org/abs/2501.04227' }, { name: 'AutoResearchClaw', url: 'https://github.com/aiming-lab/AutoResearchClaw' }],
  },
  F3: {
    basis: { zh: '参考 AI co-scientist', en: 'After AI co-scientist' },
    how: {
      zh: '一个负责人带三类子智能体：生成者出方案，评审者打分，排名者排出先后。',
      en: 'A lead with three kinds of subagent: generators propose, reviewers critique, rankers order the proposals.',
    },
    refs: [{ name: 'AI co-scientist', url: 'https://arxiv.org/abs/2502.18864' }],
  },
  F4: {
    basis: { zh: '参考 AI Scientist-v2', en: 'After AI Scientist-v2' },
    how: {
      zh: '一个负责人带扩展者和调试者，每轮并行展开 3 个节点，最多 4 轮；每个节点是一份完整的候选答案，带自测分数。',
      en: 'A lead with expanders and debuggers grows a tree 3 nodes at a time, for up to 4 rounds; each node is a complete candidate with its own test score.',
    },
    refs: [{ name: 'AI Scientist-v2', url: 'https://arxiv.org/abs/2504.08066' }],
  },
  F5: {
    basis: { zh: '参考 Kosmos', en: 'After Kosmos' },
    how: {
      zh: '每轮由规划者出题，3 个探索者并行去做，总结者把发现写进共享的世界模型文件；最多 4 轮，剩余预算不足 15% 时提前结束，由收尾者交卷。',
      en: 'Each round a planner sets questions, 3 explorers work on them in parallel and a summariser updates a shared world-model file; up to 4 rounds, stopping early below 15% of the budget, then a finisher hands in.',
    },
    refs: [{ name: 'Kosmos', url: 'https://arxiv.org/abs/2511.02824' }],
  },
  F6: {
    basis: { zh: '参考 Claude Code agent teams', en: 'After Claude Code agent teams' },
    how: {
      zh: '3 个对等的 Claude Code 进程同时运行，在共享的文件看板上认领任务、互相留言，最后投票决定交哪一份。看板是自己实现的，没有用 agent teams 的实验功能。',
      en: 'Three equal Claude Code processes run at once, claim tasks and leave notes on a shared file board, then vote on which result to hand in. The board is our own; the agent teams preview feature is not used.',
    },
    refs: [{ name: 'Claude Code agent teams', url: 'https://code.claude.com/docs/en/agent-teams' }],
  },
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
type Count = { done?: number; planned?: number }
type Progress = { updated?: string; stages?: Record<string, Count>; runs?: Record<string, Count> }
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
  // Known families keep one order whatever order the file lists them in.
  const order = (family: string) => { const i = ['tbsci', 'sab'].indexOf(family); return i < 0 ? 99 : i }
  return { families: [...families].sort((a, b) => order(a) - order(b)), tiers: [...tiers].sort((a, b) => a - b) }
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
  // The steps before the test runs: calibrating the budget, then picking each family's baseline.
  const steps = ['calibrate', 'dev']
  const stages = Object.entries(progress?.stages ?? {}).flatMap(([key, stage]) => {
    const planned = count(stage?.planned)
    return planned ? [{ key, done: Math.min(count(stage?.done) ?? 0, planned), planned }] : []
  })
  const rank = (key: string) => { const i = steps.indexOf(key); return i < 0 ? 99 : i }
  stages.sort((a, b) => rank(a.key) - rank(b.key))
  return { rows, total, updated, stages }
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
// Live data comes from the bench service, as on the benchmark pages: the small
// live payload every second, the full snapshot every few seconds, both cached
// briefly in front of the service. The file shipped with the site is the fallback.
const SERVICE = 'https://bench.hyacine.ai/api/hatb/'
const STATIC = '/research/hatb/hati.json'
// How often to ask, in seconds. The service says how often in each answer
// ("poll"); these are only the defaults for when it does not.
const poll = { live: 1, snapshot: 5 }
const seconds = (value: unknown, min: number, max: number) =>
  typeof value === 'number' && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : undefined
function hint(raw: unknown) {
  const p = (raw as { poll?: { live?: unknown; snapshot?: unknown } } | null)?.poll
  poll.live = seconds(p?.live, 0.5, 300) ?? poll.live
  poll.snapshot = seconds(p?.snapshot, 1, 3600) ?? poll.snapshot
}

export type Running = { config: string; tier?: number | null; family?: string; task?: string; part?: string; started?: number; steps?: number; cost?: number }
export type Live = {
  now?: number
  stale?: boolean
  speed?: { tps?: number; active?: number | null; series?: [number, number][] }
  cost?: { usd?: number; tokens?: { output?: number; input_miss?: number; input_hit?: number } }
  running?: Running[]
}

async function json(url: string, timeout: number) {
  const abort = new AbortController()
  const timer = setTimeout(() => abort.abort(), timeout)
  try {
    const response = await fetch(url, { signal: abort.signal, cache: 'no-store' })
    if (!response.ok) throw response.status
    return await response.json()
  } finally {
    clearTimeout(timer)
  }
}

async function snapshot(fallback: boolean) {
  try {
    const raw = await json(SERVICE + 'snapshot', 5_000)
    hint(raw)
    const result = readResults(raw)
    if (result.models.length) return result
  } catch { /* fall through */ }
  if (!fallback) return undefined
  try {
    const result = readResults(await json(STATIC, 10_000))
    if (result.models.length) return result
  } catch { /* fall through */ }
  return placeholder
}

type State = { data: typeof placeholder; live?: Live; connected: boolean }
let state: State = { data: placeholder, connected: false }
const listeners = new Set<(state: State) => void>()
let running = false
let watchers = 0

const publish = (next: Partial<State>) => {
  state = { ...state, ...next }
  for (const listener of listeners) listener(state)
}
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

// One loop for the whole page, however many parts read it; it idles while the tab is hidden.
async function loop() {
  if (running) return
  running = true
  publish({ data: (await snapshot(true)) ?? placeholder })
  let last = Date.now()
  // When the service does not answer, ask less and less often, up to once a minute.
  let backoff = 1
  while (listeners.size) {
    const started = Date.now()
    // Hidden tabs ask nothing; without a live view (the index entry) only the snapshot.
    if (document.hidden) {
      await sleep(1_000)
      continue
    }
    if (started - last >= poll.snapshot * 1000 || !watchers) {
      if (!watchers && started - last < Math.max(30, poll.snapshot) * 1000) {
        await sleep(1_000)
        continue
      }
      last = started
      const data = await snapshot(false)
      if (data) publish({ data })
    } else {
      try {
        const raw = await json(SERVICE + 'live', 4_000)
        hint(raw)
        publish({ live: raw as Live, connected: true })
        backoff = 1
      } catch {
        publish({ connected: false })
        backoff = Math.min(backoff * 2, 60 / poll.live)
      }
    }
    await sleep(Math.max(0, poll.live * backoff * 1000 - (Date.now() - started)))
  }
  running = false
}

export function useHatb(live = false) {
  const [current, setCurrent] = useState(state)
  useEffect(() => {
    listeners.add(setCurrent)
    if (live) watchers++
    setCurrent(state)
    loop()
    return () => {
      listeners.delete(setCurrent)
      if (live) watchers--
    }
  }, [live])
  return { ...current.data, live: current.live, connected: current.connected, placeholder: current.data === placeholder }
}

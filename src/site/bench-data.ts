import { useEffect, useState } from 'react'

// The models we have run through MaxxBench and DeepSWE ourselves, newest
// first. Each has its own live page under /research/, served by the bench
// service, and a snapshot of its runs that the overview reads.
export const studies = [
  {
    href: '/research/bench-kimi-k3.2-flash/',
    name: 'Kimi K3.2 Flash',
    snapshot: import.meta.env.VITE_BENCH_KIMI_SNAPSHOT ?? 'https://bench.hyacine.ai/m/kimi-k3.2-flash/api/snapshot',
  },
  {
    href: '/research/bench-muse-glimmer-1.5/',
    name: 'Muse-Glimmer-1.5',
    snapshot: import.meta.env.VITE_BENCH_MUSE_GLIMMER_SNAPSHOT ?? 'https://bench.hyacine.ai/m/muse-glimmer-1.5/api/snapshot',
  },
  {
    href: '/research/bench-deepseek-v4.1-flash-1214/',
    name: 'DeepSeek-V4.1-Flash-1214',
    snapshot: import.meta.env.VITE_BENCH_1214_SNAPSHOT ?? 'https://bench.hyacine.ai/api/snapshot',
  },
] as const

export type Study = typeof studies[number]

// The benchmarks every model runs, with the agent harness that runs them.
export const benches = [
  { key: 'maxx', name: 'MaxxBench' },
  { key: 'deepswe', name: 'DeepSWE v1.1' },
] as const
export type BenchKey = typeof benches[number]['key']
export const harness = { key: 'mswea', name: 'mini-swe-agent' }

// One benchmark's results for one model: pass rate in percent with its 95%
// interval, attempts done out of planned, and cost and time per attempt.
export type Run = {
  rate?: number
  ci?: number
  done: number
  total: number
  running: boolean
  perAttempt?: number
  seconds?: number
}

export type Result = {
  study: Study
  effort?: string
  runs: Partial<Record<BenchKey, Run>>
  // When its first attempt started and, once every run is done, when the last ended.
  started?: number
  finished?: number
}

type Attempt = { started?: number; finished?: number }
type Snapshot = {
  model?: { effort?: string; harness?: string }
  benches?: {
    key: string
    bench?: string
    harness?: string
    status?: string
    rate?: number | null
    ci?: number | null
    done?: number
    total?: number
    median_dur?: number | null
    cost?: { per_attempt?: number | null }
    recent?: Attempt[]
  }[]
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)

function read(study: Study, data: Snapshot): Result {
  const runs: Result['runs'] = {}
  let started: number | undefined
  let finished: number | undefined
  let complete = true
  for (const entry of data.benches ?? []) {
    // Earlier snapshots name neither bench nor harness: the key is the bench.
    const bench = (entry.bench ?? entry.key) as BenchKey
    const harnessKey = entry.harness ?? (data.model?.harness === harness.name ? harness.key : undefined)
    if (harnessKey !== harness.key || !benches.some(({ key }) => key === bench)) continue
    const done = finite(entry.done) ? entry.done : 0
    const total = finite(entry.total) ? entry.total : 0
    runs[bench] = {
      rate: finite(entry.rate) && entry.status !== 'planned' ? entry.rate : undefined,
      ci: finite(entry.ci) ? entry.ci : undefined,
      done, total,
      running: entry.status !== 'done',
      // A model without a public price reports none, or zero: neither is a cost.
      perAttempt: finite(entry.cost?.per_attempt) && entry.cost.per_attempt > 0 ? entry.cost.per_attempt : undefined,
      seconds: finite(entry.median_dur) ? entry.median_dur : undefined,
    }
    if (entry.status !== 'done') complete = false
    for (const attempt of entry.recent ?? []) {
      if (finite(attempt.started)) started = Math.min(started ?? Infinity, attempt.started)
      if (finite(attempt.finished)) finished = Math.max(finished ?? 0, attempt.finished)
    }
  }
  return { study, effort: data.model?.effort, runs, started, finished: complete && Object.keys(runs).length ? finished : undefined }
}

// Each snapshot is read once per page, however many parts of it show the results.
let cache: Promise<Result[]> | undefined
function load() {
  cache ??= Promise.all(studies.map((study) =>
    fetch(study.snapshot)
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: Snapshot) => read(study, data))
      // A model whose service does not answer keeps its name and shows dashes.
      .catch(() => ({ study, runs: {} }) as Result),
  ))
  return cache
}

export function useBenchResults() {
  const [results, setResults] = useState<Result[]>()
  useEffect(() => {
    let live = true
    load().then((value) => live && setResults(value))
    return () => { live = false }
  }, [])
  return results
}

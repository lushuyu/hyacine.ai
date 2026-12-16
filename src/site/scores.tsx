import { useEffect, useState } from 'react'

// One model's scores: benchmarks down the side, harnesses across the top.
// The rows and columns are fixed here so the table has its final size before
// the live numbers arrive; a run that has not started shows a dash.

export type ScoreSheet = {
  snapshot: string
  benches: { key: string; label: string }[]
  harnesses: { key: string; label: string }[]
}

type Run = { bench: string; harness: string; status?: string; rate?: number | null }
type Snapshot = {
  runs?: Run[]
  // The earlier format: one harness, named on the model.
  model?: { harness?: string }
  benches?: { key: string; label?: string; rate?: number | null; graded?: number }[]
}

function runsOf(data: Snapshot, sheet: ScoreSheet): Run[] {
  if (Array.isArray(data.runs)) return data.runs
  const harness = sheet.harnesses.find(({ label }) => label === data.model?.harness)?.key
  if (!harness) return []
  const byLabel = new Map(sheet.benches.map(({ key, label }) => [label, key]))
  return (data.benches ?? []).flatMap(({ key, label, rate, graded }) => {
    const bench = byLabel.get(label ?? '') ?? key
    return graded ? [{ bench, harness, rate }] : []
  })
}

function useScores(sheet: ScoreSheet) {
  const [scores, setScores] = useState<Map<string, number>>(new Map())
  useEffect(() => {
    const controller = new AbortController()
    fetch(sheet.snapshot, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: Snapshot) => {
        const next = new Map<string, number>()
        for (const run of runsOf(data, sheet)) {
          if (run.status !== 'planned' && typeof run.rate === 'number') next.set(`${run.bench}/${run.harness}`, run.rate)
        }
        setScores(next)
      })
      .catch(() => {
        // The table keeps its dashes; the bench page itself reports outages.
      })
    return () => controller.abort()
  }, [sheet])
  return scores
}

export function Scores({ sheet, caption }: { sheet: ScoreSheet; caption: string }) {
  const scores = useScores(sheet)
  return (
    <table className="scores" lang="en">
      <caption>{caption}</caption>
      <thead>
        <tr>
          <td />
          {sheet.harnesses.map(({ key, label }) => <th key={key} scope="col">{label}</th>)}
        </tr>
      </thead>
      <tbody>
        {sheet.benches.map((bench) => (
          <tr key={bench.key}>
            <th scope="row">{bench.label}</th>
            {sheet.harnesses.map((harness) => {
              const rate = scores.get(`${bench.key}/${harness.key}`)
              return rate === undefined
                ? <td key={harness.key} className="none">—</td>
                : <td key={harness.key}>{rate.toFixed(1)}<span>%</span></td>
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

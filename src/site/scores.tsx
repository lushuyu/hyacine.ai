import { useEffect, useState } from 'react'

// One model's scores: benchmarks down the side, harnesses across the top.
// The rows and columns are fixed here so the table has its final size before
// the live numbers arrive; a run that has not started shows a dash.

export type ScoreSheet = {
  snapshot: string
  benches: { key: string; label: string }[]
  harnesses: { key: string; label: string }[]
}

// A snapshot lists one entry per run. Newer snapshots name the run's bench and
// harness; earlier ones have a single harness, named on the model, and use the
// bench as the entry's key.
type Snapshot = {
  model?: { harness?: string }
  benches?: { key: string; bench?: string; harness?: string; status?: string; rate?: number | null }[]
}

function ratesOf(data: Snapshot, sheet: ScoreSheet) {
  const rates = new Map<string, number>()
  const only = sheet.harnesses.find(({ label }) => label === data.model?.harness)?.key
  for (const run of data.benches ?? []) {
    const bench = run.bench ?? run.key
    const harness = run.harness ?? only
    if (harness && run.status !== 'planned' && typeof run.rate === 'number') rates.set(`${bench}/${harness}`, run.rate)
  }
  return rates
}

function useScores(sheet: ScoreSheet) {
  const [scores, setScores] = useState<Map<string, number>>(new Map())
  useEffect(() => {
    const controller = new AbortController()
    fetch(sheet.snapshot, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: Snapshot) => setScores(ratesOf(data, sheet)))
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

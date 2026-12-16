import { useEffect, useState } from 'react'
import type { Language } from '@/lib/language'

// A model's pass rates, set out as comparisons. Each group changes one thing:
// its columns are what is being compared, and each row holds everything else
// fixed. Numbers that do not answer the same question never share a table.
// The groups are fixed here so the layout has its final size before the live
// numbers arrive; a run that has not started shows a dash.

export type Comparison = {
  title: Record<Language, string>
  columns: string[]
  // A cell names its run as `bench/harness`.
  rows: { label: string; cells: string[] }[]
}

export type ScoreSheet = { snapshot: string; harnesses: Record<string, string>; comparisons: Comparison[] }

// A snapshot lists one entry per run. Newer snapshots name the run's bench and
// harness; earlier ones have a single harness, named on the model, and use the
// bench as the entry's key.
type Snapshot = {
  model?: { harness?: string }
  benches?: { key: string; bench?: string; harness?: string; status?: string; rate?: number | null }[]
}

function ratesOf(data: Snapshot, sheet: ScoreSheet) {
  const rates = new Map<string, number>()
  const only = Object.keys(sheet.harnesses).find((key) => sheet.harnesses[key] === data.model?.harness)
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
        // The tables keep their dashes; the bench page itself reports outages.
      })
    return () => controller.abort()
  }, [sheet])
  return scores
}

// With `link`, each comparison leads to its own view of the results.
export function Scores({ sheet, lang, link }: { sheet: ScoreSheet; lang: Language; link?: (comparison: Comparison) => string }) {
  const scores = useScores(sheet)
  return (
    <div className="comparisons">
      {sheet.comparisons.map((comparison) => {
        const { title, columns, rows } = comparison
        const table = (
        <table key={title.en} className="scores" lang="en">
          <caption lang={lang === 'zh' ? 'zh-CN' : 'en'}>{title[lang]}</caption>
          <thead>
            <tr>
              <td />
              {columns.map((column) => <th key={column} scope="col">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, cells }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map((cell) => {
                  const rate = scores.get(cell)
                  return rate === undefined
                    ? <td key={cell} className="none">—</td>
                    : <td key={cell}>{rate.toFixed(1)}<span>%</span></td>
                })}
              </tr>
            ))}
          </tbody>
        </table>
        )
        return link ? <a key={title.en} href={link(comparison)}>{table}</a> : table
      })}
    </div>
  )
}

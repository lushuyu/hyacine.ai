import { useLanguage } from '@/lib/language'
import { Arrow, ProjectMark } from '@/site/marks'
import { Scores, type Comparison, type ScoreSheet } from '@/site/scores'
import { Shell } from '@/site/shell'

// One entry per study. A study is the evaluation of one model; the questions
// it asks are its comparisons, each of which changes one thing.
const studies: { href: string; name: string; sheet: ScoreSheet }[] = [
  {
    href: '/research/bench-deepseek-v4.1-flash-1214/',
    name: 'DeepSeek-V4.1-Flash-1214',
    sheet: {
      snapshot: import.meta.env.VITE_BENCH_1214_SNAPSHOT ?? 'https://bench.hyacine.ai/api/snapshot',
      harnesses: { mswea: 'mini-swe-agent', cc: 'Claude Code' },
      comparisons: [
        {
          title: { zh: 'MaxxBench 对 DeepSWE', en: 'MaxxBench vs DeepSWE' },
          columns: ['MaxxBench', 'DeepSWE v1.1'],
          rows: [{ label: 'mini-swe-agent', cells: ['maxx/mswea', 'deepswe/mswea'] }],
        },
        {
          title: { zh: 'mini-swe-agent 对 Claude Code', en: 'mini-swe-agent vs Claude Code' },
          columns: ['mini-swe-agent', 'Claude Code'],
          rows: [
            { label: 'MaxxBench', cells: ['maxx/mswea', 'maxx/cc'] },
            { label: 'DeepSWE v1.1', cells: ['deepswe/mswea', 'deepswe/cc'] },
          ],
        },
        {
          title: { zh: 'Terminal-Bench', en: 'Terminal-Bench' },
          columns: ['Claude Code'],
          rows: [
            { label: 'Terminal-Bench 4.1', cells: ['tb41/cc'] },
            { label: 'Terminal-Bench-Science', cells: ['tbsci/cc'] },
          ],
        },
      ],
    },
  },
]

// A study's page shows only one comparison's runs when told which they are:
// `?runs=` takes run keys, written bench-harness.
const viewOf = (href: string, { rows }: Comparison) =>
  `${href}?runs=${[...new Set(rows.flatMap((row) => row.cells))].map((cell) => cell.replace('/', '-')).join(',')}`

export function ResearchPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <section className="intro research">
        <a href="/" className="return"><Arrow direction="left" />{zh ? '返回实验室' : 'Back to the lab'}</a>
        <h1 lang="en">Hyacine Research</h1>
        <p className="summary">
          {zh ? <>研究大语言模型的能力<span>与评测方法，</span>MaxxBench、DeepSWE 的<span>实验结果</span>持续公开。</>
            : 'Research on what LLMs can do and how to measure it. Results from MaxxBench and DeepSWE runs are published as they come in.'}
        </p>
      </section>

      <section className="index" aria-labelledby="benchmarks-title">
        <h2 id="benchmarks-title">{zh ? '评测' : 'Benchmarks'}<sup aria-hidden="true">{String(studies.length).padStart(2, '0')}</sup></h2>
        <ul>
          {studies.map((study) => (
            <li key={study.href}>
              {/* The name's link covers the whole row; each comparison is a link of its own on top of it. */}
              <div className="project scored">
                <ProjectMark project="bench" />
                <h3 lang="en"><a href={study.href}>{study.name}</a></h3>
                <Arrow direction="right" />
                <Scores sheet={study.sheet} lang={lang} link={(comparison) => viewOf(study.href, comparison)} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}

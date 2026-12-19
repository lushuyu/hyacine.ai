import { useLanguage } from '@/lib/language'
import { Arrow, ProjectMark } from '@/site/marks'
import { Scores, type ScoreSheet } from '@/site/scores'
import { Shell } from '@/site/shell'

// One entry per study. A study is the evaluation of one model; the questions
// it asks are its comparisons, each of which changes one thing. Newest first.
const studies: { href: string; name: string; sheet: ScoreSheet }[] = [
  {
    href: '/research/bench-muse-glimmer-1.5/',
    name: 'Muse-Glimmer-1.5',
    sheet: {
      snapshot: import.meta.env.VITE_BENCH_MUSE_GLIMMER_SNAPSHOT ?? 'https://bench.hyacine.ai/m/muse-glimmer-1.5/api/snapshot',
      harnesses: { mswea: 'mini-swe-agent' },
      comparisons: [
        {
          title: { zh: 'MaxxBench 与 DeepSWE', en: 'MaxxBench and DeepSWE' },
          columns: ['MaxxBench', 'DeepSWE v1.1'],
          rows: [{ label: 'mini-swe-agent', cells: ['maxx/mswea', 'deepswe/mswea'] }],
        },
      ],
    },
  },
  {
    href: '/research/bench-deepseek-v4.1-flash-1214/',
    name: 'DeepSeek-V4.1-Flash-1214',
    sheet: {
      snapshot: import.meta.env.VITE_BENCH_1214_SNAPSHOT ?? 'https://bench.hyacine.ai/api/snapshot',
      harnesses: { mswea: 'mini-swe-agent' },
      comparisons: [
        {
          title: { zh: 'MaxxBench 与 DeepSWE', en: 'MaxxBench and DeepSWE' },
          columns: ['MaxxBench', 'DeepSWE v1.1'],
          rows: [{ label: 'mini-swe-agent', cells: ['maxx/mswea', 'deepswe/mswea'] }],
        },
      ],
    },
  },
]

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
              {/* The name's link covers the whole row, scores included. */}
              <div className="project scored">
                <ProjectMark project="bench" />
                <h3 lang="en"><a href={study.href}>{study.name}</a></h3>
                <Arrow direction="right" />
                <Scores sheet={study.sheet} lang={lang} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}

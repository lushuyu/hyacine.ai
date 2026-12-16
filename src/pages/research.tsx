import { useLanguage } from '@/lib/language'
import { Arrow, ProjectMark } from '@/site/marks'
import { Scores, type ScoreSheet } from '@/site/scores'
import { Shell } from '@/site/shell'

const benchmarks: { href: string; name: string; sheet: ScoreSheet }[] = [
  {
    href: '/research/bench-deepseek-v4.1-flash-1214/',
    name: 'DeepSeek-V4.1-Flash-1214',
    sheet: {
      snapshot: import.meta.env.VITE_BENCH_1214_SNAPSHOT ?? 'https://bench.hyacine.ai/api/snapshot',
      benches: [
        { key: 'maxx', label: 'MaxxBench' },
        { key: 'deepswe', label: 'DeepSWE v1.1' },
        { key: 'tb41', label: 'Terminal-Bench 4.1' },
        { key: 'tbsci', label: 'Terminal-Bench-Science' },
      ],
      harnesses: [
        { key: 'mswea', label: 'mini-swe-agent' },
        { key: 'cc', label: 'Claude Code' },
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
        <h2 id="benchmarks-title">{zh ? '评测' : 'Benchmarks'}<sup aria-hidden="true">{String(benchmarks.length).padStart(2, '0')}</sup></h2>
        <ul>
          {benchmarks.map((benchmark) => (
            <li key={benchmark.href}>
              <a href={benchmark.href} className="project scored">
                <ProjectMark project="bench" />
                <h3 lang="en">{benchmark.name}</h3>
                <Scores sheet={benchmark.sheet} caption={zh ? `${benchmark.name} 的通过率` : `Pass rates for ${benchmark.name}`} />
                <Arrow direction="right" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}

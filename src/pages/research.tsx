import { useLanguage } from '@/lib/language'
import { ArticleList } from '@/site/article-list'
import { articles } from '@/site/articles'
import { HatbPreview } from '@/site/hatb-forest'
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
      <section className="intro research" data-anchor="intro">
        <a href="/" className="return"><Arrow direction="left" />{zh ? '返回实验室' : 'Back to the lab'}</a>
        <h1 lang="en">Hyacine Research</h1>
        <p className="summary">
          {zh ? <>研究大语言模型的<span>能力与代价：</span><span>亲手评测模型，</span>也从公开数据推算<span>推理的成本、</span><span>定价与算力。</span></>
            : 'Research on what LLMs can do and what they cost: models tested first-hand, and the cost, pricing and compute of inference worked out from public data.'}
        </p>
      </section>

      <section className="index hatb-index" data-anchor="teams" aria-labelledby="teams-title">
        <h2 id="teams-title">{zh ? '团队' : 'Agent teams'}<sup aria-hidden="true">01</sup></h2>
        <ul>
          <li>
            <a className="project" href="/research/hatb/">
              <ProjectMark project="bench" />
              <HatbPreview lang={lang} />
              <Arrow direction="right" />
            </a>
          </li>
        </ul>
      </section>

      {/* Benchmarks and analysis carry equal weight: side by side, one column each. */}
      <div className="research-columns" data-anchor="studies">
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

      <section className="index analysis" aria-labelledby="analysis-title">
        <h2 id="analysis-title">{zh ? '分析' : 'Analysis'}<sup aria-hidden="true">{String(articles.length).padStart(2, '0')}</sup></h2>
        <ArticleList items={articles} lang={lang} />
      </section>
      </div>
    </Shell>
  )
}

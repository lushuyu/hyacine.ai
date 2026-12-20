import { useLanguage, type Language } from '@/lib/language'
import { ArticleList } from '@/site/article-list'
import { articles } from '@/site/articles'
import { benches, harness, useBenchResults } from '@/site/bench-data'
import { Glance } from '@/site/glance'
import { HatbPreview } from '@/site/hatb-forest'
import { Arrow } from '@/site/marks'
import { SectionHead, SectionNav, useSection } from '@/site/section-nav'
import { Shell } from '@/site/shell'
import { Updates } from '@/site/updates'

const sections = [
  { id: 'glance', zh: '一览', en: 'At a glance' },
  { id: 'teams', zh: '智能体团队', en: 'Agent teams' },
  { id: 'benchmarks', zh: '模型评测', en: 'Benchmarks' },
  { id: 'analysis', zh: '分析', en: 'Analysis' },
]

// Every measured model in one table, each row leading to its live page.
function Leaderboard({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  const results = useBenchResults()
  return (
    <table className="leaderboard">
      <thead>
        <tr>
          <th scope="col">{zh ? '模型' : 'Model'}</th>
          {benches.map(({ key, name }) => <th scope="col" key={key} lang="en">{name}</th>)}
          <th scope="col">{zh ? '进度' : 'Progress'}</th>
        </tr>
      </thead>
      <tbody>
        {(results ?? []).map(({ study, effort, runs }) => {
          const done = benches.reduce((sum, { key }) => sum + (runs[key]?.done ?? 0), 0)
          const total = benches.reduce((sum, { key }) => sum + (runs[key]?.total ?? 0), 0)
          const running = benches.some(({ key }) => runs[key]?.running)
          return (
            <tr key={study.href}>
              <th scope="row">
                <a href={study.href}><span lang="en">{study.name}</span><Arrow direction="right" /></a>
                <small lang="en">{harness.name}{effort && ' · ' + effort}</small>
              </th>
              {benches.map(({ key, name }) => {
                const run = runs[key]
                return (
                  <td key={key} data-label={name}>
                    {run?.rate === undefined ? '—' : <>{run.rate.toFixed(1)}<span>%</span></>}
                    <small>{run?.ci !== undefined && run.rate !== undefined ? '± ' + run.ci.toFixed(1) : ''}</small>
                  </td>
                )
              })}
              <td data-label={zh ? '进度' : 'Progress'}>
                {total ? <>{done}<span> / {total}</span></> : '—'}
                <small>{total ? (running ? (zh ? '进行中' : 'Running') : (zh ? '已完成' : 'Done')) : ''}</small>
              </td>
            </tr>
          )
        })}
        {!results && <tr><td colSpan={benches.length + 2} className="leaderboard-wait">{zh ? '读取中…' : 'Loading…'}</td></tr>}
      </tbody>
    </table>
  )
}

export function ResearchPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'
  const current = useSection(sections.map(({ id }) => id))
  const title = (id: string) => sections.find((s) => s.id === id)![lang]

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <section className="intro research" data-anchor="intro">
        <div>
          <a href="/" className="return"><Arrow direction="left" />{zh ? '返回实验室' : 'Back to the lab'}</a>
          <h1 lang="en">Hyacine Research</h1>
          <p className="summary">
            {zh ? <>研究大语言模型的<span>能力与代价：</span><span>亲手评测模型，</span>也从公开数据推算<span>推理的成本、</span><span>定价与算力。</span></>
              : 'Research on what LLMs can do and what they cost: models tested first-hand, and the cost, pricing and compute of inference worked out from public data.'}
          </p>
        </div>
        <aside className="latest" aria-labelledby="latest-title">
          <h2 id="latest-title">{zh ? '最新' : 'Latest'}</h2>
          <Updates lang={lang} limit={4} compact />
        </aside>
      </section>

      <div className="sectioned">
        <SectionNav sections={sections} current={current} lang={lang} />
        <div>
          <section id="glance" className="research-section" data-anchor="glance" aria-labelledby="glance-title">
            <SectionHead id="glance" title={title('glance')} more={{ href: '#benchmarks', label: zh ? '全部模型' : 'All models' }}>
              {zh ? '我们亲手评测过的模型，在同一个评测集上的通过率、费用和用时。'
                : 'The models we have tested ourselves: pass rate, cost and time on one benchmark at a time.'}
            </SectionHead>
            <Glance lang={lang} />
          </section>

          <section id="teams" className="research-section" data-anchor="teams" aria-labelledby="teams-title">
            <SectionHead id="teams" title={title('teams')} more={{ href: '/research/hatb/', label: zh ? '查看 HATB' : 'Open HATB' }}>
              {zh ? '智能体团队能把模型的能力上限推高多少，要多花多少钱。'
                : 'How far a team of agents can push a model past what it does alone, and what that costs.'}
            </SectionHead>
            <a className="panel hatb-card" href="/research/hatb/">
              <div className="hatb-card-text">
                <h3 lang="en">Hyacine Agent Team Benchmark</h3>
                <p>{zh ? 'HATB 探查智能体团队能把模型的能力上限推高多少，同时报告解题率和每题成本。题目取自 Terminal-Bench 和 ScienceAgentBench 中偏科研的部分。'
                  : 'HATB probes how far a team of agents can push a model past what it reaches on its own, reporting the solve rate and the cost per task alongside. The tasks are the research-leaning parts of Terminal-Bench and ScienceAgentBench.'}</p>
              </div>
              <div className="hatb-card-chart"><HatbPreview lang={lang} /></div>
            </a>
          </section>

          <section id="benchmarks" className="research-section" data-anchor="benchmarks" aria-labelledby="benchmarks-title">
            <SectionHead id="benchmarks" title={title('benchmarks')}>
              {zh ? <>用 <span lang="en">{harness.name}</span> 跑 MaxxBench 和 DeepSWE v1.1，每题 2 次，区间是 95% 置信区间。点开模型可以看实时进度和每道题的结果。</>
                : <>Each model runs MaxxBench and DeepSWE v1.1 under {harness.name}, 2 attempts per task; intervals are 95%. Each model's page shows live progress and every task's result.</>}
            </SectionHead>
            <div className="panel"><Leaderboard lang={lang} /></div>
          </section>

          <section id="analysis" className="research-section" data-anchor="analysis" aria-labelledby="analysis-title">
            <SectionHead id="analysis" title={title('analysis')}>
              {zh ? '从公开数据推算推理的成本、定价与算力。' : 'The cost, pricing and compute of inference, worked out from public data.'}
            </SectionHead>
            <ArticleList items={articles} lang={lang} />
          </section>
        </div>
      </div>
    </Shell>
  )
}

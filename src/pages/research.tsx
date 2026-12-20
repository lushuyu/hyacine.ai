import { useLanguage, type Language } from '@/lib/language'
import { ArticleList } from '@/site/article-list'
import { articles } from '@/site/articles'
import { Glance } from '@/site/glance'
import { HatbPreview } from '@/site/hatb-forest'
import { Arrow } from '@/site/marks'
import { SectionHead, SectionNav, useSection } from '@/site/section-nav'
import { Shell } from '@/site/shell'
import { Updates } from '@/site/updates'

const sections = [
  { id: 'teams', zh: '智能体团队', en: 'Agent teams' },
  { id: 'benchmarks', zh: '模型评测', en: 'Benchmarks' },
  { id: 'analysis', zh: '分析', en: 'Analysis' },
]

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
          <section id="teams" className="research-section" data-anchor="teams" aria-labelledby="teams-title">
            <SectionHead id="teams" title={title('teams')} more={{ href: '/research/hatb/', label: zh ? '查看 HATB' : 'Open HATB' }} />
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
            <SectionHead id="benchmarks" title={title('benchmarks')} />
            <Glance lang={lang} />
          </section>

          <section id="analysis" className="research-section" data-anchor="analysis" aria-labelledby="analysis-title">
            <SectionHead id="analysis" title={title('analysis')} />
            <ArticleList items={articles} lang={lang} />
          </section>
        </div>
      </div>
    </Shell>
  )
}

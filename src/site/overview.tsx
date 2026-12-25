import type { ReactNode } from 'react'
import type { Language } from '@/lib/language'
import { articleHref, articles } from './articles'
import { benches, useBenchResults } from './bench-data'
import { useHatb } from './hatb-data'
import { HatbPreview } from './hatb-forest'
import { Arrow } from './marks'

// One of the three strands of Research, as a card: what it measures, the
// numbers so far, and the way in.
function Card({ title, note, foot, href, children }: { title: string; note: string; foot: ReactNode; href: string; children: ReactNode }) {
  return (
    <article className="overview-card">
      <header>
        <h3>{title}</h3>
        <p>{note}</p>
      </header>
      <div className="overview-body">{children}</div>
      <a className="overview-foot" href={href}>{foot}<Arrow direction="right" /></a>
    </article>
  )
}

function Teams({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  const { models } = useHatb()
  const done = models.reduce((sum, { progress }) => sum + progress.total.done, 0)
  const planned = models.reduce((sum, { progress }) => sum + progress.total.planned, 0)
  return (
    <Card title={zh ? '智能体团队' : 'Agent teams'} href="/research/hatb/"
      note={zh ? 'HATI：团队比单干多解出的百分点 · 越高越好' : 'HATI: points gained over a single agent · Higher is better'}
      foot={<>{planned ? (zh ? `已完成 ${done} / ${planned}` : `${done} of ${planned} done`) : 'HATB'}<span>{zh ? '查看 HATB' : 'Open HATB'}</span></>}>
      <HatbPreview lang={lang} />
    </Card>
  )
}

function Benchmarks({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  const results = useBenchResults()
  return (
    <Card title={zh ? '模型评测' : 'Benchmarks'} href="/research/#benchmarks"
      note={zh ? '通过率 · 每题 2 次尝试 · 越高越好' : 'Pass rate · 2 attempts per task · Higher is better'}
      foot={<>{zh ? `${results?.length ?? '—'} 个模型` : `${results?.length ?? '—'} models`}<span>{zh ? '全部结果' : 'All results'}</span></>}>
      <ol className="overview-models">
        {(results ?? []).map(({ study, runs }) => (
          <li key={study.href}>
            <a href={study.href} lang="en">{study.name}</a>
            <div>
              {benches.map(({ key, name }) => {
                const run = runs[key]
                return (
                  <p key={key}>
                    <small lang="en">{name}</small>
                    <strong>{run?.rate === undefined ? '—' : <>{run.rate.toFixed(1)}<span>%</span></>}</strong>
                    <i className="overview-bar" data-running={run?.running || undefined}><b style={{ width: (run?.rate ?? 0) + '%' }} /></i>
                  </p>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
    </Card>
  )
}

function Analysis({ lang }: { lang: Language }) {
  const zh = lang === 'zh'
  return (
    <Card title={zh ? '分析' : 'Analysis'} href="/research/#analysis"
      note={zh ? '模型对比，推理的成本、定价与算力' : 'Model face-offs, and the cost, pricing and compute of inference'}
      foot={<>{zh ? `${articles.length} 篇` : `${articles.length} articles`}<span>{zh ? '全部文章' : 'All articles'}</span></>}>
      <ol className="overview-articles">
        {articles.slice(0, 3).map((article) => (
          <li key={article.slug}>
            <a href={articleHref(article.slug)}>
              <time dateTime={article.date}>{article.date.replaceAll('-', '.')}</time>
              <span>{article.title[lang]}</span>
            </a>
          </li>
        ))}
      </ol>
    </Card>
  )
}

// Agent teams, benchmarks and analysis side by side, each as much as the others.
export function Overview({ lang }: { lang: Language }) {
  return (
    <div className="overview">
      <Teams lang={lang} />
      <Benchmarks lang={lang} />
      <Analysis lang={lang} />
    </div>
  )
}

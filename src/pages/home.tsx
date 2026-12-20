import pansy from '@/art/pansy.webp'
import { useLanguage } from '@/lib/language'
import { Figure } from '@/site/figure'
import { Arrow, ProjectMark } from '@/site/marks'
import { Glance } from '@/site/glance'
import { SectionHead } from '@/site/section-nav'
import { GitHubLink, JumpLink, projects, Shell } from '@/site/shell'
import { Updates } from '@/site/updates'

const descriptions = {
  daily: {
    zh: <>用自选的大模型整理 Outlook <span>邮件和日历，</span><span>每天早晨</span>收到一封<span>结构化简报。</span>开源，可自行部署。</>,
    en: 'Your chosen LLM turns Outlook mail and calendar events into one structured email digest each morning. Open source and self-hostable.',
  },
  bench: {
    zh: <>研究大语言模型的<span>能力与代价：</span><span>亲手评测模型，</span>也从公开数据推算<span>推理的成本、</span><span>定价与算力。</span></>,
    en: 'Research on what LLMs can do and what they cost: models tested first-hand, and the cost, pricing and compute of inference worked out from public data.',
  },
  cerydra: {
    zh: <>金融私域 Agent：在社群里<span>解答问题、</span><span>记住讨论、</span><span>查找资料，</span><span>可选只读的</span><span>美股信息。</span><span>每个客户</span>独立部署。</>,
    en: 'An agent for private finance communities. It answers questions in the group, remembers past discussions and researches content, with an optional read-only US stock pack. Deployed separately for each customer.',
  },
}

export function HomePage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  return (
    <Shell lang={lang} setLang={setLang}>
      <section className="intro">
        <div className="statement">
          {zh ? (
            <h1 className="mission">研究大语言模型<br />用它们构建<em>智能体</em></h1>
          ) : (
            <h1 className="mission">Researching LLMs<br />and building the<br /><em>agents</em> they power</h1>
          )}
          <div className="actions">
            <JumpLink href="#work">{zh ? '浏览项目' : 'View projects'}</JumpLink>
            <GitHubLink />
          </div>
        </div>
        <Figure src={pansy} lang={lang} />
      </section>

      <section className="index" id="work" aria-labelledby="work-title">
        <h2 id="work-title">{zh ? '项目' : 'Projects'}<sup aria-hidden="true">{String(projects.length).padStart(2, '0')}</sup></h2>
        <ul>
          {projects.map(({ id, href, name }) => (
            <li key={id}>
              <a href={href} className="project">
                <ProjectMark project={id} />
                <h3>{name}</h3>
                <p>{descriptions[id][lang]}</p>
                <Arrow direction="right" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="home-section" id="research" aria-labelledby="research-title">
        <SectionHead id="research" title={zh ? 'Research 一览' : 'Research at a glance'} more={{ href: '/research/', label: zh ? '进入 Research' : 'Open Research' }}>
          {zh ? '我们亲手评测过的模型：通过率、每次尝试的费用和用时。' : 'The models we have tested ourselves: pass rate, cost and time per attempt.'}
        </SectionHead>
        <Glance lang={lang} />
      </section>

      <section className="home-section" id="latest" aria-labelledby="latest-title">
        <SectionHead id="latest" title={zh ? '最新' : 'Latest'} />
        <Updates lang={lang} limit={6} />
      </section>
    </Shell>
  )
}

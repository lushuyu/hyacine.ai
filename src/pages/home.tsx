import pansy from '@/art/pansy.webp'
import { useLanguage } from '@/lib/language'
import { Figure } from '@/site/figure'
import { Arrow, ProjectMark } from '@/site/marks'
import { GitHubLink, JumpLink, projects, Shell } from '@/site/shell'

const descriptions = {
  daily: {
    zh: <>用自选的大模型整理 Outlook <span>邮件和日历，</span><span>每天早晨</span>收到一封<span>结构化简报。</span>开源，可自行部署。</>,
    en: 'Your chosen LLM turns Outlook mail and calendar events into one structured email digest each morning. Open source and self-hostable.',
  },
  bench: {
    zh: <>大语言模型评测看板，实时展示 MaxxBench 和 DeepSWE 的<span>运行进度。</span></>,
    en: 'Follow the lab’s LLM evaluations on a live dashboard of MaxxBench and DeepSWE runs.',
  },
  cerydra: {
    zh: <>在 Discord 群里<span>回答问题，</span><span>记住讨论内容，</span>帮大家查资料、排查运维故障。</>,
    en: 'A Discord-first assistant for group Q&A, shared memory, content research and ops diagnostics.',
  },
}

export function HomePage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  return (
    <Shell lang={lang} setLang={setLang}>
      <section className="intro">
        <div className="statement">
          <p className="kicker">{zh ? '一个人的独立实验室' : 'A one-person independent lab'}</p>
          {zh ? (
            <h1 className="mission">评测大语言模型<br />用它们构建<em>智能体</em></h1>
          ) : (
            <h1 className="mission">Evaluating LLMs<br />and building the<br /><em>agents</em> they power</h1>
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
                <Arrow direction={id === 'bench' ? 'out' : 'right'} />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}

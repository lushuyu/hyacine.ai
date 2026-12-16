import knot from '@/art/knot.webp'
import { useLanguage } from '@/lib/language'
import { Figure } from '@/site/figure'
import { Arrow } from '@/site/marks'
import { JumpLink, Shell } from '@/site/shell'

const examples = [
  {
    zh: ['群内问答', '你们说的「上下文窗口」是什么意思？'],
    en: ['Group Q&A', 'What does “context window” mean in this discussion?'],
  },
  {
    zh: ['群组记忆', '上次讨论时，为什么选了这个方案？'],
    en: ['Group memory', 'Why did we pick this approach last time?'],
  },
  {
    zh: ['内容研究', '这两篇文章的观点有什么不同？'],
    en: ['Content research', 'Where do these two articles disagree?'],
  },
  {
    zh: ['运维诊断', '部署后请求超时，先从哪里查起？'],
    en: ['Ops diagnostics', 'Requests keep timing out after deployment. What should we check first?'],
  },
]

export function CerydraPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  return (
    <Shell lang={lang} setLang={setLang} current="cerydra">
      <section className="intro product">
        <div className="statement">
          <a href="/" className="return"><Arrow direction="left" />{zh ? '返回实验室' : 'Back to the lab'}</a>
          <h1 lang="en">Cerydra</h1>
          <p className="summary">
            {zh ? <>金融私域 Agent。<br />每个客户或群组独立部署，彼此隔离。</>
              : 'An agent for private finance communities. Each customer or group gets its own isolated deployment.'}
          </p>
          <div className="actions">
            <JumpLink href="#examples">{zh ? '查看提问示例' : 'See example questions'}</JumpLink>
          </div>
        </div>
        <Figure src={knot} lang={lang} />
      </section>

      <section className="index examples" id="examples" aria-labelledby="questions-title">
        <h2 id="questions-title">{zh ? '群里可以这样问' : 'Questions for Cerydra'}</h2>
        <dl>
          {examples.map((example, i) => {
            const [feature, question] = example[lang]
            return (
              <div key={feature}>
                <dt><span aria-hidden="true">0{i + 1}</span>{feature}</dt>
                <dd>{question}</dd>
              </div>
            )
          })}
        </dl>
      </section>

      <section className="limits">
        <h2>{zh ? '美股信息包' : 'US stock information'}</h2>
        <div>
          <p>{zh ? '可按需启用，信息只读。' : 'This optional pack is read-only.'}</p>
          <p>{zh ? <>Cerydra 不是<span>交易机器人。</span><span>它不执行交易，</span><span>不下单，</span><span>也不托管账户。</span></>
            : 'Cerydra is not a trading bot. It does not execute trades, place orders or take custody of any account.'}</p>
        </div>
      </section>
    </Shell>
  )
}

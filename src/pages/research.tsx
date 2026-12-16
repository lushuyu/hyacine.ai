import { useLanguage } from '@/lib/language'
import { Arrow, ProjectMark } from '@/site/marks'
import { Shell } from '@/site/shell'

const benchmarks = [
  {
    href: '/research/bench-deepseek-v4.1-flash-1214/',
    name: 'DeepSeek-V4.1-Flash-1214',
    zh: 'MaxxBench 与 DeepSWE 的实时结果。',
    en: 'Live results on MaxxBench and DeepSWE.',
  },
]

export function ResearchPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <section className="intro research">
        <a href="/" className="return"><Arrow direction="left" />{zh ? '返回实验室' : 'Back to the lab'}</a>
        <h1 lang="en">Hyacine LLM Research</h1>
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
              <a href={benchmark.href} className="project">
                <ProjectMark project="bench" />
                <h3 lang="en">{benchmark.name}</h3>
                <p>{benchmark[lang]}</p>
                <Arrow direction="right" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </Shell>
  )
}

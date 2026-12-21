import { useEffect } from 'react'
import { useLanguage } from '@/lib/language'
import { ArticleList } from '@/site/article-list'
import { articleHref, articles, togawa } from '@/site/articles'
import { Arrow } from '@/site/marks'
import { Shell } from '@/site/shell'

const runs = articles.filter(({ slug }) => slug.startsWith('togawa-test/'))

// Every run of the Togawa test, newest first, with a way into each question.
export function TogawaPage() {
  const [lang, setLang] = useLanguage()
  const zh = lang === 'zh'

  useEffect(() => {
    document.title = `${togawa[lang]} · Hyacine Research`
  }, [lang])

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <header className="series-head">
        <a href="/research/" className="return"><Arrow direction="left" />Hyacine Research</a>
        <h1>{togawa[lang]}</h1>
        <p className="dek">
          {zh ? '知乎 @鹤鸵 的丰川测试：从时事、描图、3D 建模，考到写故事和做 galgame。'
            : 'The Togawa test by @鹤鸵 on Zhihu: from current affairs, tracing and 3D modelling to writing stories and making a visual novel.'}
        </p>
      </header>
      {runs.map((run) => (
        <section key={run.slug} className="series-run">
          <ArticleList items={[run]} lang={lang} />
          <ol className="questions">
            {run.sections?.map((section) => (
              <li key={section.id}><a href={`${articleHref(run.slug)}#${section.id}`}>{section[lang]}</a></li>
            ))}
          </ol>
        </section>
      ))}
    </Shell>
  )
}

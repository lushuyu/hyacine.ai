import { useEffect, useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { useLanguage, type Language } from '@/lib/language'
import { ArticleList } from '@/site/article-list'
import { articles, formatDate, loadArticle, togawa, type Article, type Block, type FileGroup } from '@/site/articles'
import { Arrow } from '@/site/marks'
import { Shell } from '@/site/shell'

const slug = location.pathname.split('/').filter(Boolean).slice(1).join('/')

export function ArticlePage() {
  const [lang, setLang] = useLanguage()
  const [article, setArticle] = useState<Article | null | undefined>(undefined)
  const zh = lang === 'zh'

  useEffect(() => {
    loadArticle(slug).then(setArticle, () => setArticle(null))
  }, [])

  useEffect(() => {
    if (article) document.title = `${article.title[lang]} · Hyacine Research`
  }, [article, lang])

  // A link to a heading can arrive before the article does.
  useEffect(() => {
    if (article && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: 'instant' })
  }, [article])

  if (article === undefined) return <Shell lang={lang} setLang={setLang} current="bench"><div className="article-wait" /></Shell>

  if (article === null) {
    return (
      <Shell lang={lang} setLang={setLang} current="bench">
        <section className="article-head">
          <a href="/research/" className="return"><Arrow direction="left" />Hyacine Research</a>
          <h1>{zh ? '找不到这篇文章' : 'No such article'}</h1>
        </section>
      </Shell>
    )
  }

  const headings = article.blocks.flatMap((block) => (block.type === 'h' ? [block] : []))
  const more = articles.filter((other) => other.slug !== article.slug)

  return (
    <Shell lang={lang} setLang={setLang} current="bench">
      <article className={`article${headings.length ? '' : ' plain'}`}>
        <header className="article-head">
          {slug.startsWith('togawa-test/')
            ? <a href={togawa.href} className="return"><Arrow direction="left" />{togawa[lang]}</a>
            : <a href="/research/" className="return"><Arrow direction="left" />Hyacine Research</a>}
          <p className="kicker">
            <span>{article.kind?.[lang] ?? (zh ? '分析' : 'Analysis')}</span>
            <time dateTime={article.date}>{formatDate(article.date, lang)}</time>
          </p>
          <h1>{article.title[lang]}</h1>
          <p className="dek">{article.summary[lang]}</p>
        </header>

        {headings.length > 0 && <Contents headings={headings} lang={lang} />}

        <div className="prose" lang={article.bodyLang}>
          {article.blocks.map((block, i) => <BlockView key={i} block={block} index={i} lang={lang} bodyLang={article.bodyLang} />)}
        </div>
      </article>

      <section className="index more" aria-labelledby="more-title">
        <h2 id="more-title">{zh ? '更多分析' : 'More analysis'}</h2>
        <ArticleList items={more} lang={lang} />
      </section>

      <ReadingBar lang={lang} setLang={setLang} />
    </Shell>
  )
}

const htmlLang = (lang: Language) => (lang === 'zh' ? 'zh-CN' : 'en')

type BlockProps = { block: Block; index: number | string; lang: Language; bodyLang?: string }

function BlockView({ block, index, lang, bodyLang }: BlockProps) {
  const anchor = { 'data-anchor': String(index) }
  switch (block.type) {
    case 'p':
      return <p {...anchor} dangerouslySetInnerHTML={{ __html: block[lang] }} />
    case 'h': {
      const Heading = block.level === 3 ? 'h3' : 'h2'
      return <Heading {...anchor} id={block.id} lang={htmlLang(lang)} dangerouslySetInnerHTML={{ __html: block[lang] }} />
    }
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul'
      return <List {...anchor}>{block[lang].map((item, i) => <li key={i} dangerouslySetInnerHTML={{ __html: item }} />)}</List>
    }
    case 'figure': {
      const caption = block.caption?.[lang]
      return (
        <figure {...anchor}>
          <a href={block.src} aria-label={lang === 'zh' ? '查看原图' : 'Open the full image'}>
            <img src={block.src} width={block.width} height={block.height} alt={block.alt} loading="lazy" decoding="async" lang={bodyLang ?? 'en'} />
          </a>
          {caption && <figcaption dangerouslySetInnerHTML={{ __html: caption }} />}
        </figure>
      )
    }
    case 'table':
      // The blog's tables are in English in both versions.
      return (
        <div {...anchor} className="table" lang={bodyLang ?? 'en'} tabIndex={0} role="region" aria-label={lang === 'zh' ? '表格' : 'Table'}>
          <table>
            {block.head.length > 0 && (
              <thead>{block.head.map((row, r) => <tr key={r}>{row.map((cell, c) => <th key={c} dangerouslySetInnerHTML={{ __html: cell }} />)}</tr>)}</thead>
            )}
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>{row.map((cell, c) => (c === 0
                  ? <th key={c} scope="row" dangerouslySetInnerHTML={{ __html: cell }} />
                  : <td key={c} dangerouslySetInnerHTML={{ __html: cell }} />))}</tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    case 'quote':
      return <blockquote {...anchor} dangerouslySetInnerHTML={{ __html: block[lang] }} />
    case 'code':
      return <pre {...anchor} tabIndex={0}><code>{block.text}</code></pre>
    case 'rule':
      return <hr />
    case 'details':
      return (
        <details {...anchor} open={block.open}>
          <summary lang={htmlLang(lang)}>{block.title[lang]}</summary>
          <div>
            {block.blocks.map((inner, i) => <BlockView key={i} block={inner} index={`${index}-${i}`} lang={lang} bodyLang={bodyLang} />)}
          </div>
        </details>
      )
    case 'files':
      return <Files groups={block.groups} lang={lang} index={index} />
  }
}

// What each model handed in: loose files in a row, the ones in folders behind a count.
function Files({ groups, lang, index }: { groups: FileGroup[]; lang: Language; index: number | string }) {
  const link = (base: string, path: string) => (
    <li key={path}><a href={base + (path === 'index.html' ? '' : path)}>{path}</a></li>
  )
  return (
    <aside className="files" data-anchor={String(index)} lang={htmlLang(lang)} aria-label={lang === 'zh' ? '原始文件' : 'Original files'}>
      <h3>{lang === 'zh' ? '原始文件' : 'Original files'}</h3>
      {groups.map(({ label, base, paths }) => {
        const loose = paths.filter((path) => !path.includes('/'))
        const nested = paths.filter((path) => path.includes('/'))
        return (
          <div key={base}>
            <p lang="en">{label}</p>
            <ul lang="en">{loose.map((path) => link(base, path))}</ul>
            {nested.length > 0 && (
              <details>
                <summary>{lang === 'zh' ? `其余 ${nested.length} 个` : `${nested.length} more`}</summary>
                <ul lang="en">{nested.map((path) => link(base, path))}</ul>
              </details>
            )}
          </div>
        )
      })}
    </aside>
  )
}

// The article's sections beside it, the one being read marked.
function Contents({ headings, lang }: { headings: Extract<Block, { type: 'h' }>[]; lang: Language }) {
  const [current, setCurrent] = useState<string | null>(null)

  useEffect(() => {
    const update = () => {
      const line = innerHeight / 3
      let found: string | null = null
      for (const { id } of headings) {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= line) found = id
      }
      setCurrent(found)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [headings])

  return (
    <nav className="contents" aria-label={lang === 'zh' ? '目录' : 'Contents'}>
      <p>{lang === 'zh' ? '目录' : 'Contents'}</p>
      <ol>
        {headings.map(({ id, short, ...title }) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={id === current ? 'location' : undefined}
              dangerouslySetInnerHTML={{ __html: (short ?? title)[lang] }} />
          </li>
        ))}
      </ol>
    </nav>
  )
}

// Once the masthead has scrolled away, the language switch and a way back up
// float over the text in glass.
function ReadingBar({ lang, setLang }: { lang: Language; setLang: (language: Language) => void }) {
  const [shown, setShown] = useState(false)
  const zh = lang === 'zh'

  useEffect(() => {
    const masthead = document.querySelector('.masthead')
    const end = document.querySelector('.page > footer')
    if (!masthead || !end) return
    let above = true
    let below = false
    const watch = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === masthead) above = entry.isIntersecting
        else below = entry.isIntersecting
      }
      setShown(!above && !below)
    })
    watch.observe(masthead)
    watch.observe(end)
    return () => watch.disconnect()
  }, [])

  return (
    <div className="reading-bar" data-shown={shown} inert={!shown}>
      <GlassTabs
        aria-label={zh ? '语言' : 'Language'}
        value={lang}
        onValueChange={setLang}
        options={[
          { label: <span lang="zh-CN">中文</span>, value: 'zh', 'aria-label': '中文' },
          { label: <span lang="en">EN</span>, value: 'en', 'aria-label': 'English' },
        ]}
      />
      <GlassButton className="w-10 !px-0" aria-label={zh ? '回到顶部' : 'Back to top'} title={zh ? '回到顶部' : 'Back to top'}
        onClick={() => scrollTo({ top: 0 })}>
        <Arrow direction="up" />
      </GlassButton>
    </div>
  )
}

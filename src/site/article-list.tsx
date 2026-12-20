import type { Language } from '@/lib/language'
import { articleHref, formatDate, type ArticleSummary } from './articles'
import { Arrow } from './marks'

// Articles as rows: date, title and summary, the whole row a link.
export function ArticleList({ items, lang }: { items: ArticleSummary[]; lang: Language }) {
  return (
    <ul className="articles">
      {items.map((item) => (
        <li key={item.slug}>
          <a className="entry" href={articleHref(item.slug)}>
            <time dateTime={item.date} title={formatDate(item.date, lang)}>{item.date.replaceAll('-', '.')}</time>
            <span>
              <h3>{item.title[lang]}</h3>
              <p>{item.summary[lang]}</p>
            </span>
            <Arrow direction="right" />
          </a>
        </li>
      ))}
    </ul>
  )
}

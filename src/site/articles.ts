import type { Language } from '@/lib/language'
import list from '@/articles/list.json'

// Written by scripts/import-blog.py. Each block carries both languages, except
// tables and figures, which the blog printed in English only.
export type Bilingual = Record<Language, string>

export type Block =
  | { type: 'p'; en: string; zh: string }
  | { type: 'h'; level: number; id: string; en: string; zh: string }
  | { type: 'list'; ordered: boolean; en: string[]; zh: string[] }
  | { type: 'figure'; src: string; width: number; height: number; alt: string; caption?: Partial<Bilingual> }
  | { type: 'table'; head: string[][]; rows: string[][] }

export type ArticleSummary = { slug: string; date: string; title: Bilingual; summary: Bilingual }
export type Article = ArticleSummary & { source: string; cover: string | null; blocks: Block[] }

export const articles: ArticleSummary[] = list

export const articleHref = (slug: string) => `/research/${slug}/`

export function formatDate(date: string, lang: Language) {
  const [year, month, day] = date.split('-').map(Number)
  if (lang === 'zh') return `${year}年${month}月${day}日`
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

// One chunk per article, loaded by the page that shows it.
const sources = import.meta.glob<Article>(['/src/articles/*.json', '!/src/articles/list.json'], { import: 'default' })

export function loadArticle(slug: string) {
  const load = sources[`/src/articles/${slug}.json`]
  return load ? load() : Promise.resolve(null)
}

import type { Language } from '@/lib/language'
import list from '@/articles/list.json'

// Written by scripts/import-blog.py and scripts/import-togawa.py. Each block
// carries both languages, except tables, figures and code, which come in one.
export type Bilingual = Record<Language, string>

export type Block =
  | { type: 'p'; en: string; zh: string }
  // short: the heading as the contents list prints it, when the full one is long.
  | { type: 'h'; level: number; id: string; en: string; zh: string; short?: Bilingual }
  | { type: 'list'; ordered: boolean; en: string[]; zh: string[] }
  | { type: 'figure'; src: string; width: number; height: number; alt: string; caption?: Partial<Bilingual> }
  | { type: 'table'; head: string[][]; rows: string[][] }
  | { type: 'quote'; en: string; zh: string }
  | { type: 'code'; text: string }
  | { type: 'rule' }
  | { type: 'details'; title: Bilingual; open: boolean; blocks: Block[] }
  | { type: 'files'; groups: FileGroup[] }

// Files published with an article: paths under base, folders after loose files.
export type FileGroup = { label: string; base: string; paths: string[] }

// Where a list can link into an article: a heading's id and its short title.
export type Section = Bilingual & { id: string }

export type ArticleSummary = { slug: string; date: string; title: Bilingual; summary: Bilingual; kind?: Bilingual; sections?: Section[] }
// bodyLang: the running text's language, when it is the same in both versions.
export type Article = ArticleSummary & { source: string; cover: string | null; bodyLang?: string; blocks: Block[] }

export const articles: ArticleSummary[] = list

// The Togawa test is run on one model after another; each run is an article under it.
export const togawa = { href: '/research/togawa-test/', zh: '丰川测试', en: 'The Togawa Test' }

export const articleHref = (slug: string) => `/research/${slug}/`

export function formatDate(date: string, lang: Language) {
  const [year, month, day] = date.split('-').map(Number)
  if (lang === 'zh') return `${year}年${month}月${day}日`
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  })
}

// One chunk per article, loaded by the page that shows it.
const sources = import.meta.glob<Article>(['/src/articles/**/*.json', '!/src/articles/list.json'], { import: 'default' })

export function loadArticle(slug: string) {
  const load = sources[`/src/articles/${slug}.json`]
  return load ? load() : Promise.resolve(null)
}

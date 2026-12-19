import { simplify } from '../text'
import type { Article, Category } from './types'

/**
 * Reads the answer of the CMS, where a topic is called a subcategory. Leaves out broken articles.
 *
 * @throws When not a single article can be read.
 */
export function parseArticles(response: unknown): Article[] {
  const articles = Array.isArray(response) ? response.flatMap(parseArticle) : []
  if (articles.length === 0) {
    throw new Error('The CMS did not send any articles')
  }
  // Even if every limit is unreadable, replace any previously public copies on the phone.
  return articles.filter(({ minimumAge }) => Number.isSafeInteger(minimumAge) && minimumAge >= 0)
}

function readAge(value: unknown): number {
  if (typeof value === 'number') return value
  return typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : NaN
}

/** An empty list when the article cannot be used */
function parseArticle(item: Record<string, unknown> | null): Article[] {
  const { id, article_heading, article_text, cat_id, category_title, subcat_id } = item ?? {}
  const { subcategory_title, primary_emoji, ageRestrictionLevel } = item ?? {}
  if (
    !isText(id) ||
    !isText(article_text) ||
    !isText(cat_id) ||
    !isText(category_title) ||
    !isText(subcat_id) ||
    !isText(subcategory_title)
  ) {
    return []
  }
  return [
    {
      id,
      title: tidy(isText(article_heading) ? article_heading : subcategory_title),
      text: tidy(article_text),
      minimumAge: readAge(ageRestrictionLevel),
      category: {
        id: cat_id,
        title: tidy(category_title),
        emoji: isText(primary_emoji) ? primary_emoji : '',
      },
      topic: { id: subcat_id, title: tidy(subcategory_title) },
    },
  ]
}

const isText = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

/** Some French articles have an accent as apostrophe, and spaces where a line must not break */
const tidy = (text: string) =>
  text
    .trim()
    .replace(/´/g, '’')
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')

/** When the age is not known, only the articles for everybody */
export const articlesForAge = (articles: Article[], age: number = 0) =>
  articles.filter(({ minimumAge }) => minimumAge <= age)

/** Keeps the order of the CMS */
export function toCategories(articles: Article[]): Category[] {
  const categories = new Map<string, Category>()
  for (const article of articles) {
    const category = categories.get(article.category.id) ?? { ...article.category, topics: [] }
    categories.set(category.id, category)

    let topic = category.topics.find(({ id }) => id === article.topic.id)
    if (!topic) {
      topic = { ...article.topic, articles: [] }
      category.topics.push(topic)
    }
    topic.articles.push(article)
  }
  return [...categories.values()]
}

/**
 * Gives a search that returns the articles with every word. Those with all words in the title come
 * first. The texts are simplified once, at the first search: on an old phone this takes a moment.
 */
export function prepareSearch(articles: Article[]): (query: string) => Article[] {
  let index: { article: Article; title: string; all: string }[] | undefined

  return (query) => {
    index ??= articles.map((article) => ({
      article,
      title: simplify(article.title),
      all: simplify(
        [article.title, article.text, article.category.title, article.topic.title].join(' '),
      ),
    }))
    const words = simplify(query).split(/\s+/)
    const hasWords = (text: string) => words.every((word) => text.includes(word))
    const found = index.filter(({ all }) => hasWords(all))
    return [
      ...found.filter(({ title }) => hasWords(title)),
      ...found.filter(({ title }) => !hasWords(title)),
    ].map(({ article }) => article)
  }
}

/** A piece of an article: text, the address of a link, or the address of a picture. */
export type TextPart = { type: 'text' | 'link' | 'image'; value: string }

/** The CMS writes links and pictures as link::https://… and image::https://… */
export const splitText = (text: string): TextPart[] =>
  text
    .split(/((?:link|image)::https?:\/\/\S+)/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [, type, value] = /^(link|image)::(https?:\/\/\S+)$/.exec(part) ?? []
      return type ? { type: type as 'link' | 'image', value } : { type: 'text', value: part }
    })

import { parseArticles } from './articles'
import type { Article, ArticleService } from './types'

type Response = {
  status: number
  ok: boolean
  headers: { get(name: string): string | null }
  json(): Promise<unknown>
}

type Options = {
  url: string
  storage: {
    getItem(key: string): Promise<string | null>
    setItem(key: string, value: string): Promise<void>
  }
  request(
    url: string,
    options: { headers: Record<string, string>; signal: AbortSignal },
  ): Promise<Response>
  timeout?: number
}

type Saved = { etag: string | null; articles: Article[] }

/** To change when the shape of an article changes: the articles are then downloaded again */
const VERSION = 1

/** Long enough for a slow connection */
const TIMEOUT = 60 * 1000

/**
 * Downloads the articles from the CMS and saves them on the phone.
 *
 * @param options.url Address of the CMS, without a slash at the end.
 * @param options.storage Where the articles are saved. AsyncStorage in the app.
 * @param options.request `fetch` in the app.
 * @param options.timeout Milliseconds before a download is given up.
 */
export function createArticleService({
  url,
  storage,
  request,
  timeout = TIMEOUT,
}: Options): ArticleService {
  // The version we have of each language, so the CMS sends only what is new
  const etags = new Map<string, string | null>()
  const keyOf = (language: string) => `articles-${VERSION}-${language}`

  return {
    async readSaved(language) {
      try {
        const saved = JSON.parse((await storage.getItem(keyOf(language))) ?? 'null') as Saved | null
        if (!saved) {
          return null
        }
        etags.set(language, saved.etag)
        return saved.articles
      } catch {
        return null
      }
    },

    async download(language) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeout)
      try {
        const known = etags.get(language)
        const response = await request(`${url}/mobile/articles/${language}`, {
          headers: known ? { 'If-None-Match': known } : {},
          signal: controller.signal,
        })
        if (response.status === 304) {
          return null
        }
        if (!response.ok) {
          throw new Error(`The CMS answered ${response.status}`)
        }
        const articles = parseArticles(await response.json())
        const saved: Saved = { etag: response.headers.get('ETag'), articles }
        etags.set(language, saved.etag)
        // On a full phone, the articles can still be read until the app closes
        await storage.setItem(keyOf(language), JSON.stringify(saved)).catch(() => {})
        return articles
      } finally {
        clearTimeout(timer)
      }
    },
  }
}

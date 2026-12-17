import type { DownloadService } from './types'

type Response = {
  status: number
  ok: boolean
  headers: { get(name: string): string | null }
  json(): Promise<unknown>
}

/** How the app reaches the CMS and saves what it gets. */
export type CmsOptions = {
  /** Address of the CMS, without a slash at the end */
  url: string
  /** AsyncStorage in the app */
  storage: {
    getItem(key: string): Promise<string | null>
    setItem(key: string, value: string): Promise<void>
  }
  /** `fetch` in the app */
  request(
    url: string,
    options: { headers: Record<string, string>; signal: AbortSignal },
  ): Promise<Response>
  /** Milliseconds before a download is given up */
  timeout?: number
}

type Options<T> = CmsOptions & {
  /** After /mobile/ in the address, for example "articles" */
  path: string
  /**
   * Where it is saved on the phone. To change when the shape of what is saved changes: it is then
   * downloaded again.
   */
  savedAs: string
  /** Fails when the answer cannot be used, so what is saved stays */
  parse(answer: unknown): T
}

type Saved<T> = { etag: string | null; content: T }

/** Long enough for a slow connection */
const TIMEOUT = 60 * 1000

/** Downloads something from the CMS, one version per language, and saves it on the phone. */
export function createDownloadService<T>({
  url,
  storage,
  request,
  timeout = TIMEOUT,
  path,
  savedAs,
  parse,
}: Options<T>): DownloadService<T> {
  // The version we have of each language, so the CMS sends only what is new
  const etags = new Map<string, string | null>()
  const keyOf = (language: string) => `${savedAs}-${language}`

  return {
    async readSaved(language) {
      try {
        const saved = JSON.parse(
          (await storage.getItem(keyOf(language))) ?? 'null',
        ) as Saved<T> | null
        if (!saved) {
          return null
        }
        etags.set(language, saved.etag)
        return saved.content
      } catch {
        return null
      }
    },

    async download(language) {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), timeout)
      try {
        const known = etags.get(language)
        const response = await request(`${url}/mobile/${path}/${language}`, {
          headers: known ? { 'If-None-Match': known } : {},
          signal: controller.signal,
        })
        if (response.status === 304) {
          return null
        }
        if (!response.ok) {
          throw new Error(`The CMS answered ${response.status}`)
        }
        const content = parse(await response.json())
        const saved: Saved<T> = { etag: response.headers.get('ETag'), content }
        etags.set(language, saved.etag)
        // On a full phone, it can still be read until the app closes
        await storage.setItem(keyOf(language), JSON.stringify(saved)).catch(() => {})
        return content
      } finally {
        clearTimeout(timer)
      }
    },
  }
}

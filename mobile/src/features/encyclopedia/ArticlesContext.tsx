import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import type { Article, ArticleService } from '../../core/articles/types'
import { type Language, useI18n } from '../../i18n/I18nProvider'

type Articles = {
  /** In the language of the app. Undefined until there are some. */
  articles?: Article[]
  hasFailed: boolean
  refresh(): void
  refreshIfOld(): void
}

type PerLanguage<T> = Partial<Record<Language, T>>

const CHECK_AGAIN_AFTER = 60 * 60 * 1000

const ArticlesContext = createContext<Articles | null>(null)

/** Around the whole app: the articles are downloaded as soon as it opens, to be read offline later */
export function ArticlesProvider({
  service,
  children,
}: {
  service: ArticleService
  children: ReactNode
}) {
  const { language } = useI18n()
  const [articles, setArticles] = useState<PerLanguage<Article[]>>({})
  const [hasFailed, setHasFailed] = useState<PerLanguage<boolean>>({})
  const isRunning = useRef<PerLanguage<boolean>>({})
  const hasReadSaved = useRef<PerLanguage<boolean>>({})
  const checkedAt = useRef<PerLanguage<number>>({})

  const refresh = useCallback(async () => {
    if (isRunning.current[language]) {
      return
    }
    isRunning.current[language] = true
    setHasFailed((current) => ({ ...current, [language]: false }))
    const show = (found: Article[] | null) =>
      found && setArticles((current) => ({ ...current, [language]: found }))
    try {
      if (!hasReadSaved.current[language]) {
        show(await service.readSaved(language))
        hasReadSaved.current[language] = true
      }
      show(await service.download(language))
      checkedAt.current[language] = Date.now()
    } catch {
      setHasFailed((current) => ({ ...current, [language]: true }))
    } finally {
      isRunning.current[language] = false
    }
  }, [language, service])

  const refreshIfOld = useCallback(() => {
    if (Date.now() - (checkedAt.current[language] ?? 0) > CHECK_AGAIN_AFTER) {
      void refresh()
    }
  }, [language, refresh])

  useEffect(refreshIfOld, [refreshIfOld])

  const value = useMemo<Articles>(
    () => ({
      articles: articles[language],
      hasFailed: hasFailed[language] ?? false,
      refresh: () => void refresh(),
      refreshIfOld,
    }),
    [articles, hasFailed, language, refresh, refreshIfOld],
  )
  return <ArticlesContext.Provider value={value}>{children}</ArticlesContext.Provider>
}

/** All articles, for any age. The screens use useEncyclopedia(), which applies the age limit. */
export function useArticles(): Articles {
  const articles = useContext(ArticlesContext)
  if (!articles) {
    throw new Error('useArticles must be used inside ArticlesProvider')
  }
  return articles
}

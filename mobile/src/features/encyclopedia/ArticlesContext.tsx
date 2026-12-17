import { createContext, type ReactNode, useContext } from 'react'

import type { Article, ArticleService } from '../../core/articles/types'
import { type Download, useDownload } from '../../core/downloads/useDownload'

const ArticlesContext = createContext<Download<Article[]> | null>(null)

/** Around the whole app: the articles are downloaded as soon as it opens, to be read offline later */
export function ArticlesProvider({
  service,
  children,
}: {
  service: ArticleService
  children: ReactNode
}) {
  return (
    <ArticlesContext.Provider value={useDownload(service)}>{children}</ArticlesContext.Provider>
  )
}

/** All articles, for any age. The screens use useEncyclopedia(), which applies the age limit. */
export function useArticles() {
  const articles = useContext(ArticlesContext)
  if (!articles) {
    throw new Error('useArticles must be used inside ArticlesProvider')
  }
  return articles
}

import { type CmsOptions, createDownloadService } from '../downloads/downloadService'
import { parseArticles } from './articles'
import type { ArticleService } from './types'

/** The articles of the CMS, saved on the phone. */
export const createArticleService = (options: CmsOptions): ArticleService =>
  createDownloadService({
    ...options,
    path: 'articles',
    // Older copies cannot distinguish unreadable age limits from an explicit zero.
    savedAs: 'articles-3',
    parse: parseArticles,
  })

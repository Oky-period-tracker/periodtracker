/** A question and its answer. */
export type Article = {
  id: string
  title: string
  text: string
  /** 0 for everybody */
  minimumAge: number
  category: { id: string; title: string; emoji: string }
  topic: { id: string; title: string }
}

/** Articles about the same subject. The CMS calls it a subcategory. */
export type Topic = { id: string; title: string; articles: Article[] }

/** A line of the first page of the encyclopedia. */
export type Category = { id: string; title: string; emoji: string; topics: Topic[] }

/** Where the articles come from. */
export interface ArticleService {
  /** Null when nothing was saved for this language */
  readSaved(language: string): Promise<Article[] | null>
  /** Null when nothing changed since the last download. Fails without internet. */
  download(language: string): Promise<Article[] | null>
}

export type Article = {
  id: string
  title: string
  text: string
  minimumAge: number // 0 for everybody
  category: { id: string; title: string; emoji: string }
  topic: { id: string; title: string }
}

export type Topic = { id: string; title: string; articles: Article[] }

export type Category = { id: string; title: string; emoji: string; topics: Topic[] }

export interface ArticleService {
  // null when nothing was saved for this language
  readSaved(language: string): Promise<Article[] | null>
  // null when nothing changed since the last download. Fails without internet.
  download(language: string): Promise<Article[] | null>
}

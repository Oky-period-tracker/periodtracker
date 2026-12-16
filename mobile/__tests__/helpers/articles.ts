import { parseArticles } from '../../src/core/articles/articles'

type Item = Partial<ReturnType<typeof item>>

// One article, as the CMS sends it
export const item = (id: string, values: object = {}) => ({
  id,
  article_heading: `Title ${id}`,
  article_text: `Text ${id}`,
  cat_id: 'puberty',
  category_title: 'Puberty',
  primary_emoji: '🌷',
  subcat_id: 'body',
  subcategory_title: 'Body changes',
  ageRestrictionLevel: 0,
  ...values,
})

const items: Item[] = [
  item('spots', { article_heading: 'Why do I get spots?', article_text: 'Your skin makes oil.' }),
  item('grow', { article_heading: 'When will I grow?', article_text: 'Everybody is different.' }),
  item('adults', { article_heading: 'For older readers', ageRestrictionLevel: 16 }),
  item('sad', {
    article_heading: 'Why am I sad?',
    article_text: 'Feelings change. Your skin is fine.',
    cat_id: 'mind',
    category_title: 'Mental health',
    primary_emoji: '🆗',
    subcat_id: 'feelings',
    subcategory_title: 'Feelings',
  }),
]

export const englishArticles = parseArticles(items)

export const frenchArticles = parseArticles([
  item('fr-1', {
    article_heading: 'Quand a lieu l´ovulation ?',
    cat_id: 'fr-cat',
    category_title: 'Puberté',
    subcat_id: 'fr-topic',
    subcategory_title: 'Règles',
  }),
])

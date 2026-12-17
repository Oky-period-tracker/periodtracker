import { useNavigation } from '@react-navigation/native'
import { useSelector } from '../redux/useSelector'
import {
  allSubCategoriesSelector,
  articlesSelector,
  currentUserSelector,
} from '../redux/selectors'
import { useEncyclopedia } from '../screens/EncyclopediaScreen/EncyclopediaContext'
import { canAccessContent } from '../services/restriction'

// Opens the first of these articles she can read in her language; null when there is none
export const useOpenArticle = (ids: string[]): (() => void) | null => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const navigation = useNavigation() as any // typed per stack; this crosses tabs
  const articles = useSelector(articlesSelector)
  const subCategories = useSelector(allSubCategoriesSelector)
  const user = useSelector(currentUserSelector)
  const { setQuery } = useEncyclopedia()

  const articleId = ids.find((id) => {
    const article = articles.byId[id]
    return article && article.live !== false && canAccessContent(article, user)
  })
  const subcategory = articleId && subCategories.find((item) => item?.articles.includes(articleId))
  if (!subcategory) return null

  return () => {
    setQuery('') // an earlier search would hide the article
    navigation.navigate('encyclopedia', {
      screen: 'Articles',
      params: { subcategoryId: subcategory.id, articleId },
      initial: false, // keep the encyclopedia behind it, for the back button
    })
  }
}

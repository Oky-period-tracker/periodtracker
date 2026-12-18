import { useNavigation } from '@react-navigation/native'
import { useEncyclopedia } from '../screens/EncyclopediaScreen/EncyclopediaContext'

// Opens the first of these articles she can read in her language; null when there is none
export const useOpenArticle = (ids: string[]): (() => void) | null => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const navigation = useNavigation() as any // typed per stack; this crosses tabs
  const { moderatedArticles } = useEncyclopedia()

  const article = ids.length ? moderatedArticles.find((item) => ids.includes(item.id)) : undefined
  if (!article) return null

  return () =>
    navigation.navigate('encyclopedia', {
      screen: 'Articles',
      params: { subcategoryId: article.subCategoryId, articleId: article.id },
      initial: false, // keep the encyclopedia behind it, for the back button
    })
}

import { type StaticScreenProps, useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Article } from '../../core/articles/types'
import { AppText } from '../../ui/AppText'
import { ChevronDownIcon } from '../../ui/icons'
import { PressableRow, RowGroup } from '../../ui/Rows'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { colors, space } from '../../ui/theme'
import { ArticleText } from './ArticleText'
import { useEncyclopedia } from './EncyclopediaContext'
import { useReturnWhenGone } from './useReturnWhenGone'

/** With an article, found by searching, it is open and comes first */
type Props = StaticScreenProps<{ topicId: string; articleId?: string }>

/** The questions of a topic. Each opens its answer in place. */
export function TopicScreen({ route }: Props) {
  const navigation = useNavigation()
  const { topicId, articleId } = route.params
  const topic = useEncyclopedia()
    ?.categories.flatMap(({ topics }) => topics)
    .find(({ id }) => id === topicId)
  useReturnWhenGone(!topic)

  const articles = topic?.articles ?? []
  const shown = [
    ...articles.filter(({ id }) => id === articleId),
    ...articles.filter(({ id }) => id !== articleId),
  ]

  return (
    <ScreenLayout title={topic?.title} onBack={navigation.goBack}>
      {shown.map((article) => (
        <Answer
          key={article.id}
          article={article}
          startsOpen={article.id === articleId || shown.length === 1}
        />
      ))}
    </ScreenLayout>
  )
}

/** A question. Pressing it shows or hides the answer. */
function Answer({ article, startsOpen }: { article: Article; startsOpen: boolean }) {
  const [isOpen, setIsOpen] = useState(startsOpen)

  return (
    <RowGroup>
      <PressableRow
        label={article.title}
        isExpanded={isOpen}
        onPress={() => setIsOpen((current) => !current)}
      >
        <AppText variant="label" style={styles.title}>
          {article.title}
        </AppText>
        <View style={isOpen && styles.up}>
          <ChevronDownIcon size={20} color={colors.symbols.orange} />
        </View>
      </PressableRow>
      {isOpen && (
        <View style={styles.text}>
          <ArticleText text={article.text} />
        </View>
      )}
    </RowGroup>
  )
}

const styles = StyleSheet.create({
  title: { flex: 1 },
  up: { transform: [{ rotate: '180deg' }] },
  text: { paddingHorizontal: space.l, paddingBottom: space.m, gap: space.m },
})

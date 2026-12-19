import { type NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native'
import { memo, useDeferredValue, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useProfile } from '../../core/accounts/SessionContext'
import type { Article, Category } from '../../core/articles/types'
import { useI18n } from '../../i18n/I18nProvider'
import type { EncyclopediaParams } from '../../navigation/MainTabs'
import { AppText } from '../../ui/AppText'
import { Card } from '../../ui/Card'
import { NotDownloaded } from '../../ui/NotDownloaded'
import { LinkRow, RowGroup } from '../../ui/Rows'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SearchField } from '../../ui/SearchField'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { colors, radius } from '../../ui/theme'
import { useArticles } from './ArticlesContext'
import { useEncyclopedia } from './EncyclopediaContext'

const MIN_SEARCH_LENGTH = 2
const MAX_RESULTS = 30

/** The first page of the encyclopedia: the categories, or the results of a search. */
export function EncyclopediaScreen() {
  const { t } = useI18n()
  const { avatar } = useProfile()
  const articles = useArticles()
  const encyclopedia = useEncyclopedia()
  const [search, setSearch] = useState('')
  const query = useDeferredValue(search.trim())

  useFocusEffect(articles.refreshIfOld)

  if (encyclopedia?.categories.length === 0) {
    return (
      <ScreenLayout title={t('tabEncyclopedia')}>
        <SpeechBubble text={t('noArticlesForAge')} speaker={avatar} />
      </ScreenLayout>
    )
  }

  return (
    <ScreenLayout title={t('tabEncyclopedia')}>
      <SpeechBubble title={t('exploreTitle')} text={t('exploreText')} speaker={avatar} />
      {encyclopedia ? (
        <>
          <SearchField
            label={t('searchEncyclopedia')}
            placeholder={t('searchPlaceholder')}
            value={search}
            onChangeText={setSearch}
          />
          {query.length < MIN_SEARCH_LENGTH ? (
            <Categories categories={encyclopedia.categories} />
          ) : (
            <Results find={encyclopedia.search} query={query} />
          )}
        </>
      ) : (
        <NotDownloaded
          download={articles}
          loading={t('articlesLoading')}
          failed={t('articlesFailed')}
        />
      )}
    </ScreenLayout>
  )
}

/** One line per category. */
const Categories = memo(function Categories({ categories }: { categories: Category[] }) {
  const navigation = useNavigation<NavigationProp<EncyclopediaParams>>()

  return (
    <RowGroup>
      {categories.map(({ id, title, emoji }, index) => (
        <LinkRow
          key={id}
          label={title}
          hasLine={index > 0}
          icon={
            <View
              style={[
                styles.emoji,
                { backgroundColor: colors.emojis[index % colors.emojis.length] },
              ]}
            >
              <AppText style={styles.emojiText} maxFontSizeMultiplier={1}>
                {emoji}
              </AppText>
            </View>
          }
          onPress={() => navigation.navigate('EncyclopediaCategory', { categoryId: id })}
        />
      ))}
    </RowGroup>
  )
})

/** The articles that match the search, the best first. Not rendered again on each letter typed. */
const Results = memo(function Results({
  find,
  query,
}: {
  find(query: string): Article[]
  query: string
}) {
  const { t } = useI18n()
  const navigation = useNavigation<NavigationProp<EncyclopediaParams>>()
  const results = useMemo(() => find(query), [find, query])

  if (results.length === 0) {
    return (
      <Card>
        <AppText accessibilityLiveRegion="polite">{t('nothingFound')}</AppText>
      </Card>
    )
  }
  return (
    <>
      <RowGroup>
        {results.slice(0, MAX_RESULTS).map(({ id, title, category, topic }, index) => (
          <LinkRow
            key={id}
            label={title}
            detail={`${category.title} · ${topic.title}`}
            hasLine={index > 0}
            onPress={() =>
              navigation.navigate('EncyclopediaTopic', { topicId: topic.id, articleId: id })
            }
          />
        ))}
      </RowGroup>
      {results.length > MAX_RESULTS && (
        <Card>
          <AppText>{t('moreResults', { count: `${MAX_RESULTS}` })}</AppText>
        </Card>
      )}
    </>
  )
})

const styles = StyleSheet.create({
  emoji: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emojiText: { fontSize: 18, lineHeight: 24 },
})

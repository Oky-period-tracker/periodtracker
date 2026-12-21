import {
  type NavigationProp,
  type StaticScreenProps,
  useNavigation,
} from '@react-navigation/native'

import type { EncyclopediaParams } from '../../navigation/MainTabs'
import { LinkRow, RowGroup } from '../../ui/Rows'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { useEncyclopedia } from './EncyclopediaContext'
import { useReturnWhenGone } from './useReturnWhenGone'

type Props = StaticScreenProps<{ categoryId: string }>

/** The topics of a category. */
export function CategoryScreen({ route }: Props) {
  const navigation = useNavigation<NavigationProp<EncyclopediaParams>>()
  const category = useEncyclopedia()?.categories.find(({ id }) => id === route.params.categoryId)
  useReturnWhenGone(!category)

  return (
    <ScreenLayout title={category?.title} onBack={navigation.goBack}>
      {category && (
        <RowGroup>
          {category.topics.map(({ id, title }, index) => (
            <LinkRow
              key={id}
              label={title}
              hasLine={index > 0}
              onPress={() => navigation.navigate('EncyclopediaTopic', { topicId: id })}
            />
          ))}
        </RowGroup>
      )}
    </ScreenLayout>
  )
}

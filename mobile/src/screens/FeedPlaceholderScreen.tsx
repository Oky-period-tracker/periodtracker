import { type StaticScreenProps, useNavigation } from '@react-navigation/native'

import type { ThemeId } from '../core/accounts/types'
import { useI18n } from '../i18n/I18nProvider'
import { startFrom } from '../navigation/startFrom'
import { AppText } from '../ui/AppText'
import { Button } from '../ui/Button'
import { Card } from '../ui/Card'
import { ScreenLayout } from '../ui/ScreenLayout'

// Until the Feed exists
export function FeedPlaceholderScreen({
  route,
}: StaticScreenProps<{ name: string; theme: ThemeId }>) {
  const { t } = useI18n()
  const navigation = useNavigation()

  return (
    <ScreenLayout theme={route.params.theme}>
      <Card>
        <AppText variant="title" accessibilityRole="header">
          {t('feedTitle', { name: route.params.name })}
        </AppText>
        <AppText>{t('feedText')}</AppText>
        <Button
          label={t('startAgain')}
          variant="plain"
          onPress={() => navigation.dispatch(startFrom('Welcome'))}
        />
      </Card>
    </ScreenLayout>
  )
}

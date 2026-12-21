import { ActivityIndicator } from 'react-native'

import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { Button } from './Button'
import { Card } from './Card'
import { colors } from './theme'

type Props = {
  download: { hasFailed: boolean; refresh(): void }
  /** Read aloud while it loads */
  loading: string
  failed: string
}

/** Shown before the first download: loading, or how to try again. */
export function NotDownloaded({ download, loading, failed }: Props) {
  const { t } = useI18n()

  return (
    <Card>
      {download.hasFailed ? (
        <>
          <AppText accessibilityLiveRegion="polite">{failed}</AppText>
          <Button label={t('tryAgain')} onPress={download.refresh} />
        </>
      ) : (
        <ActivityIndicator accessibilityLabel={loading} size="large" color={colors.back} />
      )}
    </Card>
  )
}

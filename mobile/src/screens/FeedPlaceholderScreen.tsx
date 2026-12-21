import { useProfile } from '../core/accounts/SessionContext'
import { useI18n } from '../i18n/I18nProvider'
import { ScreenLayout } from '../ui/ScreenLayout'
import { SpeechBubble } from '../ui/SpeechBubble'

/** Until this section exists */
export function FeedPlaceholderScreen() {
  const { t } = useI18n()
  const { name, avatar } = useProfile()

  return (
    <ScreenLayout title={t('tabFeed')}>
      <SpeechBubble title={t('feedTitle', { name })} text={t('comingSoon')} speaker={avatar} />
    </ScreenLayout>
  )
}

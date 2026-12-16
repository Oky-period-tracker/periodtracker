import { useProfile } from '../core/accounts/SessionContext'
import { useI18n } from '../i18n/I18nProvider'
import { ScreenLayout } from '../ui/ScreenLayout'
import { SpeechBubble } from '../ui/SpeechBubble'

// Until this section exists
export function EncyclopediaPlaceholderScreen() {
  const { t } = useI18n()
  const { avatar } = useProfile()

  return (
    <ScreenLayout title={t('tabEncyclopedia')}>
      <SpeechBubble text={t('comingSoon')} speaker={avatar} />
    </ScreenLayout>
  )
}

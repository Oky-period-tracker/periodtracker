import { useI18n } from '../../i18n/I18nProvider'
import { useLeave } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Popup } from '../../ui/Popup'

/** Asks before logging out. The profile stays on the phone. */
export function LogOutPopup({ onClose }: { onClose(): void }) {
  const { t } = useI18n()
  const leave = useLeave()

  return (
    <Popup visible onClose={onClose} title={t('logOutTitle')}>
      <AppText>{t('logOutText')}</AppText>
      <Button label={t('logOutYes')} onPress={() => leave('WhosUsingOky')} />
      <Button label={t('logOutNo')} variant="calm" onPress={onClose} />
    </Popup>
  )
}

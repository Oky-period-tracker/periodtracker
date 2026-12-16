import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { Popup } from './Popup'

/** Says that a part of the app is not ready yet. */
export function ComingSoon({ visible, onClose }: { visible: boolean; onClose(): void }) {
  const { t } = useI18n()
  return (
    <Popup visible={visible} onClose={onClose} title={t('comingSoonTitle')}>
      <AppText>{t('comingSoon')}</AppText>
    </Popup>
  )
}

import { useNavigation } from '@react-navigation/native'

import { useI18n } from '../../i18n/I18nProvider'
import { Button } from '../../ui/Button'

type Props = {
  canContinue: boolean
  canGoBack?: boolean
  onContinue(): void | Promise<void>
}

export function StepButtons({ canContinue, canGoBack = true, onContinue }: Props) {
  const { t } = useI18n()
  const navigation = useNavigation()
  return (
    <>
      <Button
        label={t('goBack')}
        variant="plain"
        disabled={!canGoBack}
        onPress={navigation.goBack}
      />
      <Button label={t('continue')} disabled={!canContinue} onPress={onContinue} />
    </>
  )
}

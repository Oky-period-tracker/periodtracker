import { useNavigation } from '@react-navigation/native'

import { useI18n } from '../../i18n/I18nProvider'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { ThemePicker } from '../profile/ThemePicker'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'

/** Sign-up, step 2. The chosen background is shown at once. */
export function ChooseThemeScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()

  return (
    <ScreenLayout
      theme={draft.theme}
      footer={
        <StepButtons
          canContinue={draft.theme !== undefined}
          onContinue={() => navigation.navigate('AboutYou')}
        />
      }
    >
      <SpeechBubble title={t('themeTitle')} text={t('themeText')} />
      <ThemePicker value={draft.theme} onChange={(theme) => update({ theme })} />
    </ScreenLayout>
  )
}

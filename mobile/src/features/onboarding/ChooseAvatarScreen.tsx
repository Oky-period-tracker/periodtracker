import { useNavigation } from '@react-navigation/native'

import { useI18n } from '../../i18n/I18nProvider'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { AvatarPicker } from '../profile/AvatarPicker'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'

/** Sign-up, step 1. */
export function ChooseAvatarScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()

  return (
    <ScreenLayout
      footer={
        <StepButtons
          canContinue={draft.avatar !== undefined}
          onContinue={() => navigation.navigate('ChooseTheme')}
        />
      }
    >
      <SpeechBubble title={t('avatarTitle')} text={t('avatarText')} />
      <AvatarPicker value={draft.avatar} onChange={(avatar) => update({ avatar })} />
    </ScreenLayout>
  )
}

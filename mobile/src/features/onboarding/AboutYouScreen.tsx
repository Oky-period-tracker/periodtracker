import { useNavigation } from '@react-navigation/native'

import { useI18n } from '../../i18n/I18nProvider'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { AboutYouFields, isComplete, useNameCheck } from '../profile/AboutYouFields'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'

/** Sign-up, step 3: nickname, age and place. */
export function AboutYouScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()
  const nameCheck = useNameCheck(draft.name)

  return (
    <ScreenLayout
      theme={draft.theme}
      footer={
        <StepButtons
          canContinue={isComplete(draft, nameCheck)}
          onContinue={() => navigation.navigate('ProtectAccount')}
        />
      }
    >
      <SpeechBubble title={t('aboutTitle')} text={t('aboutText')} speaker={draft.avatar} />
      <AboutYouFields values={draft} nameCheck={nameCheck} onChange={update} />
    </ScreenLayout>
  )
}

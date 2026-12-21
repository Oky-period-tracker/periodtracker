import { usePreventRemove } from '@react-navigation/native'
import { useEffect, useState } from 'react'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import {
  dateOfBirthFromAge,
  MIN_PASSWORD_LENGTH,
  normalisePassword,
} from '../../core/accounts/rules'
import type { Profile, SecretQuestion, SignUpInput } from '../../core/accounts/types'
import { type TextKey, useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { Card } from '../../ui/Card'
import { PasswordField } from '../../ui/PasswordField'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SelectField } from '../../ui/SelectField'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { TextField } from '../../ui/TextField'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'
import { useOpenFeed } from './useOpenFeed'

const questions: { value: SecretQuestion; name: TextKey }[] = [
  { value: 'favourite_teacher', name: 'secretTeacher' },
  { value: 'favourite_singer', name: 'secretSinger' },
  { value: 'secret_word', name: 'secretWord' },
]

/** Sign-up, last step: password and secret question. Creates the account. */
export function ProtectAccountScreen() {
  const { t } = useI18n()
  const accounts = useAccounts()
  const openFeed = useOpenFeed()
  const { draft, update } = useSignUp()
  const [isCreating, setIsCreating] = useState(false)
  const [created, setCreated] = useState<Profile>()
  const [hasFailed, setHasFailed] = useState(false)
  const { password = '', passwordAgain = '', secretQuestion, secretAnswer = '' } = draft

  const isTooShort = normalisePassword(password).length < MIN_PASSWORD_LENGTH
  const isDifferent = normalisePassword(password) !== normalisePassword(passwordAgain)
  const input = isTooShort || isDifferent ? undefined : toSignUpInput(draft)

  const signUp = async (values: SignUpInput) => {
    setHasFailed(false)
    setIsCreating(true)
    try {
      setCreated(await accounts.signUp(values))
    } catch {
      setHasFailed(true)
    } finally {
      setIsCreating(false)
    }
  }

  // Going back, changing the nickname and continuing would create a second account
  usePreventRemove(isCreating, () => {})

  // Once the screen can be left again
  useEffect(() => {
    if (created && !isCreating) {
      openFeed(created)
    }
  }, [created, isCreating, openFeed])

  return (
    <ScreenLayout
      theme={draft.theme}
      footer={
        <StepButtons
          canGoBack={!isCreating}
          canContinue={input !== undefined}
          onContinue={() => (input ? signUp(input) : undefined)}
        />
      }
    >
      <SpeechBubble title={t('protectTitle')} text={t('protectText')} speaker={draft.avatar} />
      <Card>
        <PasswordField
          label={t('passwordNew')}
          placeholder={t('passwordPlaceholder')}
          value={password}
          onChangeText={(value) => update({ password: value })}
          rule={{ text: t('passwordTooShort'), isMet: !isTooShort }}
        />
        <PasswordField
          label={t('passwordAgain')}
          placeholder={t('passwordPlaceholder')}
          value={passwordAgain}
          onChangeText={(value) => update({ passwordAgain: value })}
          rule={{ text: t('passwordMismatch'), isMet: !isDifferent }}
        />
        <SelectField
          label={t('secretQuestion')}
          placeholder={t('secretQuestionPlaceholder')}
          value={secretQuestion}
          options={questions.map(({ value, name }) => ({ value, label: t(name) }))}
          onChange={(value) => update({ secretQuestion: value })}
        />
        <TextField
          label={t('secretAnswer')}
          placeholder={t('secretAnswerPlaceholder')}
          hint={t('secretAnswerHint')}
          value={secretAnswer}
          onChangeText={(value) => update({ secretAnswer: value })}
        />
        {hasFailed && (
          <AppText variant="error" accessibilityLiveRegion="polite">
            {t('somethingWentWrong')}
          </AppText>
        )}
      </Card>
    </ScreenLayout>
  )
}

/** Undefined when an answer is missing */
function toSignUpInput(draft: ReturnType<typeof useSignUp>['draft']): SignUpInput | undefined {
  const { name, avatar, theme, age, country, province, location, gender } = draft
  const { password, secretQuestion } = draft
  const secretAnswer = normalisePassword(draft.secretAnswer ?? '')
  if (
    !name ||
    !avatar ||
    !theme ||
    !age ||
    !country ||
    !province ||
    !location ||
    !gender ||
    !password ||
    !secretQuestion ||
    !secretAnswer
  ) {
    return undefined
  }
  return {
    name: name.trim(),
    avatar,
    theme,
    dateOfBirth: dateOfBirthFromAge(age, new Date()),
    country,
    province,
    location,
    gender,
    password: normalisePassword(password),
    secretQuestion,
    secretAnswer,
  }
}

import { useNavigation } from '@react-navigation/native'
import { useCallback, useEffect, useState } from 'react'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { ageFromDateOfBirth, dateOfBirthFromAge } from '../../core/accounts/rules'
import { useProfile } from '../../core/accounts/SessionContext'
import type { Details, ProfileChanges } from '../../core/accounts/types'
import { useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { type AboutYou, AboutYouFields, isComplete, useNameCheck } from '../profile/AboutYouFields'
import { SaveScreen } from './SaveScreen'

/** Changes the answers of "Tell us about you". Reads them first. */
export function MyProfileScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const accounts = useAccounts()
  const { id } = useProfile()
  const [details, setDetails] = useState<Details>()
  const [hasFailed, setHasFailed] = useState(false)

  const load = useCallback(
    () => accounts.getDetails(id).then(setDetails, () => setHasFailed(true)),
    [accounts, id],
  )

  useEffect(() => {
    void load()
  }, [load])

  if (details) {
    return <ProfileForm details={details} />
  }
  return (
    <ScreenLayout title={t('myProfile')} onBack={navigation.goBack}>
      {hasFailed && (
        <Card>
          <AppText variant="error" accessibilityLiveRegion="polite">
            {t('somethingWentWrong')}
          </AppText>
          <Button label={t('tryAgain')} onPress={load} />
        </Card>
      )}
    </ScreenLayout>
  )
}

/** The form, once the current answers are known. */
function ProfileForm({ details }: { details: Details }) {
  const { t } = useI18n()
  const { id, name } = useProfile()
  const { dateOfBirth, ...others } = details
  const [current] = useState<AboutYou>({
    ...others,
    name,
    age: ageFromDateOfBirth(dateOfBirth, new Date()),
  })
  const [values, setValues] = useState(current)
  const nameCheck = useNameCheck(values.name, id)

  return (
    <SaveScreen
      title={t('myProfile')}
      text={t('myProfileText')}
      changes={isComplete(values, nameCheck) ? getChanges(current, values) : undefined}
    >
      <AboutYouFields
        values={values}
        nameCheck={nameCheck}
        onChange={(changed) => setValues((previous) => ({ ...previous, ...changed }))}
      />
    </SaveScreen>
  )
}

/** Only what is different, so the exact date of birth is kept unless the age was changed */
function getChanges(current: AboutYou, values: AboutYou): ProfileChanges | undefined {
  const { age, name, ...details } = values
  const changes: ProfileChanges = {}
  if (name?.trim() !== current.name) {
    changes.name = name
  }
  if (age && age !== current.age) {
    changes.dateOfBirth = dateOfBirthFromAge(age, new Date())
  }
  const { age: _age, name: _name, ...currentDetails } = current
  const changed = Object.entries(details).filter(
    ([key, value]) => value !== currentDetails[key as keyof typeof currentDetails],
  )
  Object.assign(changes, Object.fromEntries(changed))
  return Object.keys(changes).length > 0 ? changes : undefined
}

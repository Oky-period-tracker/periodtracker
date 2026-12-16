import { useNavigation } from '@react-navigation/native'
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { MIN_AGE, MIN_NAME_LENGTH, OLDER_THAN_35 } from '../../core/accounts/rules'
import type { Gender, Location } from '../../core/accounts/types'
import { countryOptions, OTHER_PROVINCE, provinceOptions } from '../../data/places'
import { type TextKey, useI18n } from '../../i18n/I18nProvider'
import { Card } from '../../ui/Card'
import { ChoiceButton } from '../../ui/ChoiceButton'
import { Field } from '../../ui/Field'
import { CityIcon, VillageIcon } from '../../ui/icons'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SelectField } from '../../ui/SelectField'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { TextField } from '../../ui/TextField'
import { space } from '../../ui/theme'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'

const ages = Array.from({ length: OLDER_THAN_35 - MIN_AGE + 1 }, (_, index) => MIN_AGE + index)

const locations: { value: Location; name: TextKey; icon: ReactNode }[] = [
  { value: 'Urban', name: 'locationUrban', icon: <CityIcon /> },
  { value: 'Rural', name: 'locationRural', icon: <VillageIcon /> },
]

const genders: { value: Gender; name: TextKey }[] = [
  { value: 'Female', name: 'genderFemale' },
  { value: 'Male', name: 'genderMale' },
  { value: 'Other', name: 'genderOther' },
  { value: 'Prefer not to say', name: 'genderNotSaid' },
]

export function AboutYouScreen() {
  const { t, language } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()
  const { name = '', age, country, province, location, gender } = draft

  const isNameTooShort = name.trim().length < MIN_NAME_LENGTH
  const isAvailable = useIsNameAvailable(name)
  const countries = useMemo(() => countryOptions(language), [language])
  const provinces = useMemo(
    () => (country ? provinceOptions(country, language) : []),
    [country, language],
  )

  const canContinue =
    !isNameTooShort && isAvailable === true && !!age && !!province && !!location && !!gender

  return (
    <ScreenLayout
      theme={draft.theme}
      footer={
        <StepButtons
          canContinue={canContinue}
          onContinue={() => navigation.navigate('ProtectAccount')}
        />
      }
    >
      <SpeechBubble title={t('aboutTitle')} text={t('aboutText')} speaker={draft.avatar} />
      <Card>
        <TextField
          label={t('nicknameQuestion')}
          placeholder={t('nicknamePlaceholder')}
          value={name}
          onChangeText={(value) => update({ name: value })}
          error={!isNameTooShort && isAvailable === false ? t('nicknameTaken') : undefined}
          rule={{ text: t('nicknameTooShort'), isMet: !isNameTooShort }}
        />
        <SelectField
          label={t('ageQuestion')}
          placeholder={t('agePlaceholder')}
          value={age?.toString()}
          options={ages.map((value) => ({
            value: String(value),
            label: value === OLDER_THAN_35 ? t('ageOlder') : t('ageOption', { age: String(value) }),
          }))}
          onChange={(value) => update({ age: Number(value) })}
        />
        <SelectField
          label={t('countryQuestion')}
          placeholder={t('countryPlaceholder')}
          value={country}
          options={countries}
          onChange={(value) => {
            if (value !== country) {
              update({ country: value, province: undefined })
            }
          }}
          searchable
        />
        {country && (
          <SelectField
            label={t('provinceQuestion')}
            placeholder={t('provincePlaceholder')}
            value={province}
            options={provinces}
            onChange={(value) => update({ province: value })}
            searchable
            alwaysShown={OTHER_PROVINCE}
          />
        )}
        <Field label={t('locationQuestion')}>
          <View accessibilityRole="radiogroup" style={styles.choices}>
            {locations.map(({ value, name: label, icon }) => (
              <ChoiceButton
                key={value}
                label={t(label)}
                icon={icon}
                selected={location === value}
                onPress={() => update({ location: value })}
              />
            ))}
          </View>
        </Field>
        <Field label={t('genderQuestion')}>
          <View accessibilityRole="radiogroup" style={styles.choices}>
            {genders.map(({ value, name: label }) => (
              <ChoiceButton
                key={value}
                label={t(label)}
                selected={gender === value}
                onPress={() => update({ gender: value })}
              />
            ))}
          </View>
        </Field>
      </Card>
    </ScreenLayout>
  )
}

// undefined while the answer for the current name is not known yet
function useIsNameAvailable(name: string): boolean | undefined {
  const accounts = useAccounts()
  const [checked, setChecked] = useState<{ name: string; isAvailable: boolean }>()

  useEffect(() => {
    let isCurrent = true
    void accounts
      .isNameAvailable(name)
      .catch(() => true) // the nickname is checked again when the account is created
      .then((isAvailable) => {
        if (isCurrent) {
          setChecked({ name, isAvailable })
        }
      })
    return () => {
      isCurrent = false
    }
  }, [accounts, name])

  return checked?.name === name ? checked.isAvailable : undefined
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
})

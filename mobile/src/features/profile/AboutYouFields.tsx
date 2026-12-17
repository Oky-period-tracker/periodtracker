import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react'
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
import { SelectField } from '../../ui/SelectField'
import { TextField } from '../../ui/TextField'
import { space } from '../../ui/theme'

/** The answers so far. Any of them can still be missing. */
export type AboutYou = {
  name?: string
  age?: number
  country?: string
  province?: string
  location?: Location
  gender?: Gender
}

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

type Props = {
  values: AboutYou
  nameCheck: NameCheck
  onChange(values: AboutYou): void
}

/** The questions of "Tell us about you", for the sign-up and for "My profile". */
export function AboutYouFields({ values, nameCheck, onChange }: Props) {
  const { t, language } = useI18n()
  const { name = '', age, country, province, location, gender } = values
  const countries = useMemo(() => countryOptions(language), [language])
  const provinces = useMemo(
    () => (country ? provinceOptions(country, language) : []),
    [country, language],
  )

  return (
    <Card>
      <TextField
        label={t('nicknameQuestion')}
        placeholder={t('nicknamePlaceholder')}
        value={name}
        onChangeText={(value) => onChange({ name: value })}
        error={nameCheck.isTaken ? t('nicknameTaken') : undefined}
        rule={{ text: t('nicknameTooShort'), isMet: !nameCheck.isTooShort }}
      />
      <SelectField
        label={t('ageQuestion')}
        placeholder={t('agePlaceholder')}
        value={age?.toString()}
        options={ages.map((value) => ({
          value: String(value),
          label: value === OLDER_THAN_35 ? t('ageOlder') : t('ageOption', { age: String(value) }),
        }))}
        onChange={(value) => onChange({ age: Number(value) })}
      />
      <SelectField
        label={t('countryQuestion')}
        placeholder={t('countryPlaceholder')}
        value={country}
        options={countries}
        onChange={(value) => {
          if (value !== country) {
            onChange({ country: value, province: undefined })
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
          onChange={(value) => onChange({ province: value })}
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
              onPress={() => onChange({ location: value })}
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
              onPress={() => onChange({ gender: value })}
            />
          ))}
        </View>
      </Field>
    </Card>
  )
}

/** Whether every question has a valid answer. */
export const isComplete = (
  { age, country, province, location, gender }: AboutYou,
  nameCheck: NameCheck,
) => nameCheck.isAvailable && !!age && !!country && !!province && !!location && !!gender

/** The check also asks online: only once the person stops typing */
const PAUSE = 300

type NameCheck = { isTooShort: boolean; isTaken: boolean; isAvailable: boolean }

/** Give the id of the profile that already has this name, if any */
export function useNameCheck(name: string = '', ownId?: string): NameCheck {
  const isTooShort = name.trim().length < MIN_NAME_LENGTH
  const isFree = useIsNameFree(name, ownId)
  return {
    isTooShort,
    isTaken: !isTooShort && isFree === false,
    isAvailable: !isTooShort && isFree === true,
  }
}

/** Undefined while the answer for the current name is not known yet */
function useIsNameFree(name: string, ownId?: string): boolean | undefined {
  const accounts = useAccounts()
  const isFirst = useRef(true)
  const [checked, setChecked] = useState<{ name: string; isAvailable: boolean }>()

  useEffect(() => {
    let isCurrent = true
    const check = async () => {
      // The nickname is checked again when the answers are saved
      const isAvailable = await accounts.isNameAvailable(name, ownId).catch(() => true)
      if (isCurrent) {
        setChecked({ name, isAvailable })
      }
    }
    // The nickname that is already there when the screen opens is not being typed
    const timer = setTimeout(check, isFirst.current ? 0 : PAUSE)
    isFirst.current = false
    return () => {
      clearTimeout(timer)
      isCurrent = false
    }
  }, [accounts, name, ownId])

  return checked?.name === name ? checked.isAvailable : undefined
}

const styles = StyleSheet.create({
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: space.s },
})

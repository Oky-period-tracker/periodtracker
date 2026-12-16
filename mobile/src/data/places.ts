import type { Language } from '../i18n/I18nProvider'
import countries from './countries.json'
import provinces from './provinces.json'

type Option = { value: string; label: string }
type Names = Record<Language, string>

/** The province to choose when none of the list fits. */
export const OTHER_PROVINCE = '0'
const otherNames: Names = { en: 'Other', fr: 'Autre' }

const byLabel = (a: Option, b: Option) => a.label.localeCompare(b.label)

/** All countries, sorted by name in this language. */
export function countryOptions(language: Language): Option[] {
  return Object.entries(countries as Record<string, Names>)
    .map(([value, names]) => ({ value, label: names[language] }))
    .sort(byLabel)
}

/** The provinces of a country, sorted by name, then "Other". */
export function provinceOptions(country: string, language: Language): Option[] {
  const ofCountry = (provinces as Record<string, ({ uid: number } & Names)[]>)[country] ?? []
  return [
    ...ofCountry
      .map(({ uid, ...names }) => ({ value: String(uid), label: names[language] }))
      .sort(byLabel),
    { value: OTHER_PROVINCE, label: otherNames[language] },
  ]
}

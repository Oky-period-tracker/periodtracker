import type { Language } from '../i18n/I18nProvider'
import countries from './countries.json'
import provinces from './provinces.json'

type Option = { value: string; label: string }
type Names = Record<Language, string>

/** The province to choose when none of the list fits. */
export const OTHER_PROVINCE = '0'
const otherNames: Names = { en: 'Other', fr: 'Autre', tr: 'Diğer' }

function byLabel(language: Language) {
  const collator = new Intl.Collator(language)
  return (a: Option, b: Option) => collator.compare(a.label, b.label)
}

/** All countries, sorted by name in this language. */
export function countryOptions(language: Language): Option[] {
  return Object.entries(countries)
    .map(([value, names]) => ({ value, label: names[language] }))
    .sort(byLabel(language))
}

/** The provinces of a country, sorted by name, then "Other". */
export function provinceOptions(country: string, language: Language): Option[] {
  // Keep the original place name when there is no Turkish spelling.
  const byCountry: Record<string, { uid: number; en: string; fr: string; tr?: string }[]> =
    provinces
  const ofCountry = byCountry[country] ?? []
  return [
    ...ofCountry
      .map(({ uid, ...names }) => ({ value: String(uid), label: names[language] ?? names.en }))
      .sort(byLabel(language)),
    { value: OTHER_PROVINCE, label: otherNames[language] },
  ]
}

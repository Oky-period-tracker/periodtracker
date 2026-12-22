import { getLocales } from 'expo-localization'
import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

import en from './en.json'
import fr from './fr.json'
import tr from './tr.json'

/** The name of a text. Each language must define every key in en.json. */
export type TextKey = keyof typeof en
/** The languages of the app. */
export type Language = 'en' | 'fr' | 'tr'

const texts: Record<Language, Record<TextKey, string>> = { en, fr, tr }

/** Each language is written in its own language */
export const languages: { value: Language; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
  { value: 'tr', label: 'Türkçe' },
]

type I18n = {
  language: Language
  setLanguage(language: Language): void
  t(key: TextKey, values?: Record<string, string>): string
}

const I18nContext = createContext<I18n | null>(null)

/** The first language of the phone if the app has it, otherwise English. */
function phoneLanguage(): Language {
  const code = getLocales()[0]?.languageCode
  return languages.find(({ value }) => value === code)?.value ?? 'en'
}

/** Keeps the language of the app. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState(phoneLanguage)

  const i18n = useMemo<I18n>(
    () => ({
      language,
      setLanguage,
      t: (key, values = {}) =>
        texts[language][key].replace(/{(\w+)}/g, (match, name: string) => values[name] ?? match),
    }),
    [language],
  )

  return <I18nContext.Provider value={i18n}>{children}</I18nContext.Provider>
}

/** The language, and `t` to get a text: `t('feedTitle', { name })` fills in `{name}`. */
export function useI18n(): I18n {
  const i18n = useContext(I18nContext)
  if (!i18n) {
    throw new Error('useI18n must be used inside I18nProvider')
  }
  return i18n
}

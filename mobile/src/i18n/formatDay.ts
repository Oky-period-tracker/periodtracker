import type { Day } from '../core/periods/days'
import type { Language } from './I18nProvider'

/** British English, because the design puts the day before the month */
const locales: Record<Language, string> = { en: 'en-GB', fr: 'fr-FR' }

type Name = Pick<Intl.DateTimeFormatOptions, 'weekday' | 'month'>

/** Slow to make, and the tracker needs them for each day */
const formats = new Map<string, Intl.DateTimeFormat>()

function nameOf(day: Day, language: Language, name: Name) {
  const key = language + JSON.stringify(name)
  const format =
    formats.get(key) ?? new Intl.DateTimeFormat(locales[language], { ...name, timeZone: 'UTC' })
  formats.set(key, format)
  return format.format(new Date(`${day}T00:00:00Z`))
}

/** The parts of a date, to show separately: 6 and Oct. */
export const dayParts = (day: Day, language: Language) => ({
  number: String(Number(day.slice(8))),
  month: nameOf(day, language, { month: 'short' }),
})

/** 6 Oct, always on one line */
export function shortDay(day: Day, language: Language) {
  const { number, month } = dayParts(day, language)
  return `${number}\u00a0${month}`
}

/** Tue 6 Oct */
export const shortWeekday = (day: Day, language: Language) =>
  `${nameOf(day, language, { weekday: 'short' })} ${shortDay(day, language)}`

/** Tuesday 6 October */
export const fullDay = (day: Day, language: Language) =>
  [
    nameOf(day, language, { weekday: 'long' }),
    dayParts(day, language).number,
    nameOf(day, language, { month: 'long' }),
  ].join(' ')

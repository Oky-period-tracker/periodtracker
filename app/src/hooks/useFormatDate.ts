import moment, { Moment } from 'moment'
import { Locale, calendarTranslations } from '../resources/translations'
import { currentLocaleSelector } from '../redux/selectors'
import { useSelector } from '../redux/useSelector'

export const useFormatDate = () => {
  const locale = useSelector(currentLocaleSelector) as Locale
  const translations = calendarTranslations[locale]

  const formatMomentDayMonth = (date?: Moment) => {
    // `DD MMM`
    if (!date) {
      return ''
    }
    const monthNumber = parseInt(date.format('M')) - 1
    const monthName = translations.monthNamesShort[monthNumber]
    return `${date.format('DD')}\n${monthName}`
  }

  const formatMonthYear = (date?: string) => {
    if (!date) {
      return ''
    }
    const momentDate = moment(date)
    const monthNumber = parseInt(momentDate.format('M')) - 1
    const monthName = translations.monthNamesShort[monthNumber]
    return monthName + ' ' + momentDate.format('YYYY')
  }

  const formatDayMonthYear = (date?: Moment) => {
    if (!date) {
      return ''
    }
    const momentDate = moment(date)
    const monthNumber = parseInt(momentDate.format('M')) - 1
    const monthName = translations.monthNamesShort[monthNumber]
    return `${date.format('DD')} ${monthName} ${momentDate.format('YYYY')}`
  }

  // A day with its month in her language, e.g. "5 January", "5 января", "5 de enero"
  const formatDayFullMonth = (date: string) => {
    const momentDate = moment(date)
    const months = translations.monthNamesInDate ?? translations.monthNames
    return (translations.dayMonthFormat ?? '{day} {month}')
      .replace('{day}', `${momentDate.date()}`)
      .replace('{month}', months[momentDate.month()])
  }

  return { formatMomentDayMonth, formatMonthYear, formatDayMonthYear, formatDayFullMonth }
}

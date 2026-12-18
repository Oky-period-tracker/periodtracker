export interface CalendarTranslations {
  monthNames: string[]
  monthNamesShort: string[]
  dayNames: string[]
  dayNamesShort: string[]
  // A day with its month, as in "5 January". Month names as written after a day number
  // (lowercase, or the genitive in Russian) and the word order; default monthNames and '{day} {month}'
  monthNamesInDate?: string[]
  dayMonthFormat?: string
}

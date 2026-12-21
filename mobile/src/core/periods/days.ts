/** A calendar day, YYYY-MM-DD. It has no hour, so a time zone never moves it. */
export type Day = string

const DAY_MS = 24 * 60 * 60 * 1000

/** The number of days since 1970, to count with. */
export const toIndex = (day: Day): number => Date.parse(`${day}T00:00:00Z`) / DAY_MS

/** The calendar day of a number from toIndex(). */
export const toDay = (index: number): Day => new Date(index * DAY_MS).toISOString().slice(0, 10)

/** The day that the phone shows at this moment. */
export const localDay = (date: Date): Day =>
  toDay(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)

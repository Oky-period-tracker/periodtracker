/** The youngest age offered in the list of ages. */
export const MIN_AGE = 9
/** The last age of the list, shown as "older than 35". */
export const OLDER_THAN_35 = 36
/** Fewest characters in a nickname, without the spaces around it. */
export const MIN_NAME_LENGTH = 3
/** Fewest characters in a password, without the spaces around it. */
export const MIN_PASSWORD_LENGTH = 3

/** The latest date of birth that gives this age today, so nobody is treated as older than they are */
export function dateOfBirthFromAge(age: number, today: Date): string {
  const year = today.getFullYear() - age
  const month = today.getMonth()
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate()
  const day = Math.min(today.getDate(), lastDayOfMonth)
  return [year, month + 1, day].map((part) => String(part).padStart(2, '0')).join('-')
}

/** 36 stands for "older than 35", as in the list of ages */
export function ageFromDateOfBirth(dateOfBirth: string, today: Date): number {
  const [year, month, day] = dateOfBirth.split('-').map(Number)
  const hadBirthday =
    today.getMonth() + 1 > month || (today.getMonth() + 1 === month && today.getDate() >= day)
  return Math.min(today.getFullYear() - year - (hadBirthday ? 0 : 1), OLDER_THAN_35)
}

/** For comparing names only. The name is stored as typed. */
export function normaliseName(name: string): string {
  return name.trim().toLowerCase()
}

/** Same rule as version 8, so one password works in both */
export function normalisePassword(password: string): string {
  return password.trim().toLowerCase()
}

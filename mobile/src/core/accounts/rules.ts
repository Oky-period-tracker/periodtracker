export const MIN_AGE = 9
export const OLDER_THAN_35 = 36
export const MIN_NAME_LENGTH = 3
export const MIN_PASSWORD_LENGTH = 3

// The latest date of birth that gives this age today, so nobody is treated as older than they are
export function dateOfBirthFromAge(age: number, today: Date): string {
  const year = today.getFullYear() - age
  const month = today.getMonth()
  const lastDayOfMonth = new Date(year, month + 1, 0).getDate()
  const day = Math.min(today.getDate(), lastDayOfMonth)
  return [year, month + 1, day].map((part) => String(part).padStart(2, '0')).join('-')
}

// For comparing names only. The name is stored as typed.
export function normaliseName(name: string): string {
  return name.trim().toLowerCase()
}

// Same rule as version 8, so one password works in both
export function normalisePassword(password: string): string {
  return password.trim().toLowerCase()
}

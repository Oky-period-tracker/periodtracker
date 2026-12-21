import { type Day, localDay, toDay, toIndex } from '../periods/days'
import type { PeriodHistory } from '../periods/history'
import type { StoredAccount } from './memoryAccountService'
import { dateOfBirthFromAge } from './rules'
import type { Details } from './types'

const details: Details = {
  dateOfBirth: dateOfBirthFromAge(14, new Date()),
  country: 'MA',
  province: '0',
  location: 'Rural',
  gender: 'Female',
}

/** The day of the design: the period started three days ago */
export const demoPeriods = (today: Day): PeriodHistory => ({
  periodDays: [31, 30, 29, 28, 3].map((daysAgo) => toDay(toIndex(today) - daysAgo)),
  otherDays: [],
  averageCycle: 28,
  averagePeriod: 2,
  cycles: [28],
  isPredictionOff: false,
})

/** Profiles to review the returning screens in development. Their password is "oky". */
export const demoAccounts: StoredAccount[] = [
  {
    profile: { id: 'demo-1', name: 'Ari', avatar: 'ari', theme: 'hills', savedOnline: true },
    details,
    periods: demoPeriods(localDay(new Date())),
    password: 'oky',
  },
  {
    profile: { id: 'demo-2', name: 'Nadia', avatar: 'nur', theme: 'mosaic', savedOnline: false },
    details,
    password: 'oky',
  },
  {
    profile: { id: 'demo-3', name: 'Ali', avatar: 'kuku', theme: 'village', savedOnline: true },
    details,
    password: 'oky',
  },
]

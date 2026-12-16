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

/** Profiles to review the returning screens in development. Their password is "oky". */
export const demoAccounts: StoredAccount[] = [
  {
    profile: { id: 'demo-1', name: 'Ari', avatar: 'ari', theme: 'hills', savedOnline: true },
    details,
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

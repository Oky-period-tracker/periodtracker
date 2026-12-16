import type { Profile } from './types'

// Profiles to review the returning screens in development. Their password is "oky".
export const demoAccounts: { profile: Profile; password: string }[] = [
  {
    profile: { id: 'demo-1', name: 'Ari', avatar: 'ari', theme: 'hills', savedOnline: true },
    password: 'oky',
  },
  {
    profile: { id: 'demo-2', name: 'Nadia', avatar: 'nur', theme: 'mosaic', savedOnline: false },
    password: 'oky',
  },
  {
    profile: { id: 'demo-3', name: 'Ali', avatar: 'kuku', theme: 'village', savedOnline: true },
    password: 'oky',
  },
]

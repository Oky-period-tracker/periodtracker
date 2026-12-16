import { normaliseName, normalisePassword } from './rules'
import type { AccountService, Profile } from './types'

type StoredAccount = { profile: Profile; password: string }

// Temporary: accounts are lost when the app closes. The real storage and API replace this.
export function createMemoryAccountService(seed: StoredAccount[] = []): AccountService {
  const stored = seed.map((account) => ({
    ...account,
    password: normalisePassword(account.password),
  }))

  const find = (name: string) =>
    stored.find(({ profile }) => normaliseName(profile.name) === normaliseName(name))

  return {
    async listProfiles() {
      return stored.map(({ profile }) => profile)
    },

    async isNameAvailable(name) {
      return !find(name)
    },

    async signUp({ name, avatar, theme, password }) {
      if (find(name)) {
        throw new Error('This name is already used')
      }
      const profile: Profile = {
        id: `local-${stored.length + 1}`,
        name: name.trim(),
        avatar,
        theme,
        savedOnline: false,
      }
      stored.push({ profile, password: normalisePassword(password) })
      return profile
    },

    async logIn(name, password) {
      const account = find(name)
      if (!account || account.password !== normalisePassword(password)) {
        return { ok: false, reason: 'wrong_credentials' }
      }
      return { ok: true, profile: account.profile }
    },
  }
}

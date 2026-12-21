import { NO_HISTORY, type PeriodHistory } from '../periods/history'
import { normaliseName, normalisePassword } from './rules'
import type { AccountService, Details, Profile } from './types'

/** An account as it is kept on the phone. */
export type StoredAccount = {
  profile: Profile
  details: Details
  password: string
  periods?: PeriodHistory
}

/** For the tests and the demo profiles: accounts are lost when the app closes. */
export function createMemoryAccountService(seed: StoredAccount[] = []): AccountService {
  let stored = seed.map((account) => ({
    ...account,
    password: normalisePassword(account.password),
  }))
  let created = 0

  const find = (name: string) =>
    stored.find(({ profile }) => normaliseName(profile.name) === normaliseName(name))

  const get = (id: string) => {
    const account = stored.find(({ profile }) => profile.id === id)
    if (!account) {
      throw new Error('This account does not exist')
    }
    return account
  }

  const isFree = (name: string, exceptId?: string) => {
    const owner = find(name)
    return !owner || owner.profile.id === exceptId
  }

  return {
    async listProfiles() {
      return stored.map(({ profile }) => profile)
    },

    async isNameAvailable(name, exceptId) {
      return isFree(name, exceptId)
    },

    async signUp({ name, avatar, theme, password, ...input }) {
      if (!isFree(name)) {
        throw new Error('This name is already used')
      }
      created += 1
      const profile: Profile = {
        id: `local-${created}`,
        name: name.trim(),
        avatar,
        theme,
        savedOnline: false,
      }
      const { dateOfBirth, country, province, location, gender } = input
      stored.push({
        profile,
        details: { dateOfBirth, country, province, location, gender },
        password: normalisePassword(password),
      })
      return profile
    },

    async logIn(name, password) {
      const account = find(name)
      if (!account || account.password !== normalisePassword(password)) {
        return { ok: false, reason: 'wrong_credentials' }
      }
      return { ok: true, profile: account.profile }
    },

    async getDetails(id) {
      return get(id).details
    },

    async getPeriodHistory(id) {
      return get(id).periods ?? NO_HISTORY
    },

    async updateProfile(id, { name, avatar, theme, ...details }) {
      const account = get(id)
      if (name !== undefined && !isFree(name, id)) {
        throw new Error('This name is already used')
      }
      account.profile = {
        ...account.profile,
        name: name?.trim() ?? account.profile.name,
        avatar: avatar ?? account.profile.avatar,
        theme: theme ?? account.profile.theme,
      }
      account.details = { ...account.details, ...details }
      return account.profile
    },

    async deleteAccount(id, password) {
      if (get(id).password !== normalisePassword(password)) {
        return { ok: false, reason: 'wrong_password' }
      }
      stored = stored.filter(({ profile }) => profile.id !== id)
      return { ok: true }
    },

    async sync() {},

    onChange: () => () => {},
  }
}

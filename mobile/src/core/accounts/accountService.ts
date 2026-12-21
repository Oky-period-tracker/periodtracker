import { NO_HISTORY } from '../periods/history'
import { type AccountApi, ApiError, type OnlineAccount } from './accountApi'
import type { AccountStore, SavedAccount } from './accountStore'
import { hashPassword, isPassword } from './passwords'
import { MIN_NAME_LENGTH, normaliseName, normalisePassword } from './rules'
import type { AccountService, AvatarId, Details, Profile } from './types'

type Options = {
  store: AccountStore
  api: AccountApi
  /** A UUID: the API accepts nothing else */
  randomId(): string
  randomBytes(count: number): Uint8Array
  /** For an account that chose none, or one that only version 8 has */
  defaultAvatar: AvatarId
}

const SALT_LENGTH = 16

/** For an account that chose nothing, or something only version 8 has. As in version 8. */
const DEFAULT_THEME = 'village'

/**
 * The accounts of this phone, saved online. Everything happens on the phone first, so the app works
 * without internet. The API gets the changes when it can be reached.
 */
export function createAccountService({
  store,
  api,
  randomId,
  randomBytes,
  defaultAvatar,
}: Options): AccountService {
  const listeners = new Set<(profile: Profile) => void>()
  const tell = (account: SavedAccount) =>
    listeners.forEach((listener) => listener(toProfile(account)))

  const find = async (name: string) =>
    (await store.accounts()).find((account) => hasName(account, name))

  const get = async (id: string) => {
    const account = (await store.accounts()).find(({ profile }) => profile.id === id)
    if (!account) {
      throw new Error('This account does not exist')
    }
    return account
  }

  const newHash = (password: string) => hashPassword(password, randomBytes(SALT_LENGTH))

  // ---- Sending ----

  async function sendDeletions() {
    for (const deletion of await store.deletions()) {
      await ignoreFailure(async () => {
        if ('token' in deletion) {
          await api.deleteAccount(deletion.token)
        } else {
          // The answer to the sign-up never came: the account may exist, or be somebody else's
          for (const name of deletion.names) {
            const online = await api.logIn(name, deletion.password)
            if (online?.id === deletion.id) {
              await api.deleteAccount(online.token)
            }
          }
        }
        await store.removeDeletion(deletion.id)
      })
    }
  }

  /**
   * Sends something with the nickname. Undefined when the API refuses it: somebody else has it, and
   * nothing is sent again until it is changed.
   */
  async function sendWithName<T>(id: string, name: string, send: () => Promise<T>) {
    try {
      return await send()
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 409)) {
        throw error
      }
      const account = await store.update(id, (current) => ({
        ...current,
        // It can be changed since
        needsOtherName: current.profile.name === name,
        unsent: {
          ...current.unsent,
          signUp: current.unsent.signUp && { ...current.unsent.signUp, sentAs: undefined },
        },
      }))
      if (account) {
        tell(account)
      }
      return undefined
    }
  }

  async function sendSignUp(id: string) {
    // First, in case the app is closed or the account deleted before the answer comes
    const waiting = await store.update(id, (current) => {
      const { signUp } = current.unsent
      const sentAs = [...new Set([...(signUp?.sentAs ?? []), current.profile.name])]
      return { ...current, unsent: { ...current.unsent, signUp: signUp && { ...signUp, sentAs } } }
    })
    if (!waiting?.unsent.signUp) {
      return undefined
    }
    const { details, secretQuestion } = waiting
    const { name } = waiting.profile
    const { password, secretAnswer, dateSignedUp } = waiting.unsent.signUp
    const online = await sendWithName(id, name, () =>
      api.signUp({ ...details, id, name, password, secretQuestion, secretAnswer, dateSignedUp }),
    )
    if (!online) {
      return undefined
    }
    const account = await store.update(id, (current) => ({
      ...current,
      token: online.token,
      unsent: { ...current.unsent, signUp: undefined },
    }))
    if (account) {
      tell(account)
    }
    return account
  }

  async function sendAccount(waiting: SavedAccount) {
    const { id } = waiting.profile
    if (waiting.unsent.signUp && waiting.needsOtherName) {
      return
    }
    const account = waiting.unsent.signUp ? await sendSignUp(id) : waiting
    if (!account?.token) {
      return
    }
    const { token, profile, details, unsent, needsOtherName } = account
    if (unsent.avatar || unsent.theme) {
      await api.savePreferences(token, {
        avatar: unsent.avatar ? profile.avatar : undefined,
        theme: unsent.theme ? profile.theme : undefined,
      })
      await markSent(id, { avatar: unsent.avatar, theme: unsent.theme })
    }
    if (unsent.info && !needsOtherName) {
      // Only what changed: the rest may have been changed on another phone
      const values = { ...details, name: profile.name }
      const info = pick(values, Object.keys(unsent.info) as (keyof typeof values)[])
      const isSent = await sendWithName(id, profile.name, async () => {
        await api.editInfo(token, info)
        return true
      })
      if (isSent) {
        await markSent(id, { info: unsent.info })
      }
    }
  }

  /** What changed again during the sending keeps waiting */
  const markSent = (id: string, { info, ...sent }: Omit<SavedAccount['unsent'], 'signUp'>) =>
    store.update(id, (current) => {
      const unsent = { ...current.unsent, ...withoutSent(current.unsent, sent) }
      const left = withoutSent(current.unsent.info ?? {}, info ?? {})
      const isInfoLeft = Object.values(left).some((revision) => revision !== undefined)
      return { ...current, unsent: { ...unsent, info: isInfoLeft ? left : undefined } }
    })

  async function sendAll() {
    await sendDeletions()
    for (const { profile } of await store.accounts()) {
      // Again for each: it can be changed or deleted while the ones before are sent
      const account = (await store.accounts()).find((one) => one.profile.id === profile.id)
      if (account && isWaiting(account)) {
        await ignoreFailure(() => sendAccount(account))
      }
    }
  }

  let running: Promise<void> | undefined
  let hasNew = false

  /** One at a time. Asked again while it runs, it starts over to take the latest changes. */
  function sync(): Promise<void> {
    hasNew = true
    running ??= (async () => {
      while (hasNew) {
        hasNew = false
        await ignoreFailure(sendAll)
      }
    })().finally(() => {
      running = undefined
    })
    return running
  }

  // ---- Receiving ----

  /** Version 9 only reads the periods, so what is online is always right */
  const keepPeriods = ({ id, periods }: OnlineAccount) =>
    ignoreFailure(async () => {
      if (periods) {
        await store.savePeriods(id, periods)
      }
    })

  /**
   * Takes over what the API has. Not when something was waiting or changed on this phone since
   * `asked`, the account as it was before the request: the answer can be older than that.
   */
  async function receive(asked: SavedAccount, online: OnlineAccount) {
    const account = await store.update(asked.profile.id, (current) => {
      const { token, details, secretQuestion, avatar, theme } = online
      if (isWaiting(asked) || isWaiting(current) || current.revision !== asked.revision) {
        return { ...current, token }
      }
      return {
        ...current,
        token,
        details,
        secretQuestion,
        profile: {
          ...current.profile,
          avatar: avatar ?? current.profile.avatar,
          theme: theme ?? current.profile.theme,
        },
      }
    })
    if (account) {
      tell(account)
      await keepPeriods(online)
      tell(account)
    }
    return account
  }

  /** In the background: the account is already open */
  async function refresh(account: SavedAccount, password: string) {
    await ignoreFailure(async () => {
      if (account.token) {
        const online = await api.logIn(account.profile.name, normalisePassword(password))
        if (online?.id === account.profile.id) {
          await receive(account, online)
        }
      }
    })
    await sync()
  }

  const wrong = { ok: false, reason: 'wrong_credentials' } as const

  /** The password on this phone is not right, but it may have been changed on another one */
  async function logInAgain(account: SavedAccount, password: string) {
    if (!account.token) {
      return wrong
    }
    const online = await api
      .logIn(account.profile.name, normalisePassword(password))
      .catch(() => null)
    if (online?.id !== account.profile.id) {
      return wrong
    }
    const hash = await newHash(password)
    await store.update(account.profile.id, (current) => ({ ...current, password: hash }))
    const updated = await receive(account, online)
    return updated ? ({ ok: true, profile: toProfile(updated) } as const) : wrong
  }

  async function logInOnline(name: string, password: string) {
    const before = await store.accounts()
    let online: OnlineAccount | null
    try {
      online = await api.logIn(name.trim(), normalisePassword(password))
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      return { ok: false, reason: 'offline' } as const
    }
    if (!online || (await store.deletions()).some(({ id }) => id === online.id)) {
      return wrong
    }
    const hash = await newHash(password)
    const known = before.find(({ profile }) => profile.id === online.id)
    if (known) {
      // Its nickname was changed on another phone
      await store.update(online.id, (current) => ({
        ...current,
        password: hash,
        profile: {
          ...current.profile,
          name: current.unsent.info?.name ? current.profile.name : name.trim(),
        },
      }))
      const updated = await receive(known, online)
      return updated ? ({ ok: true, profile: toProfile(updated) } as const) : wrong
    }
    const { id, token, details, secretQuestion, avatar, theme } = online
    const account: SavedAccount = {
      profile: {
        id,
        name: name.trim(),
        avatar: avatar ?? defaultAvatar,
        theme: theme ?? DEFAULT_THEME,
      },
      details,
      secretQuestion,
      password: hash,
      token,
      revision: 0,
      unsent: {},
    }
    await store.add(account)
    await keepPeriods(online)
    return { ok: true, profile: toProfile(account) } as const
  }

  return {
    async listProfiles() {
      return (await store.accounts()).map(toProfile)
    },

    async isNameAvailable(name, exceptId) {
      const onPhone = await find(name)
      if (onPhone && onPhone.profile.id !== exceptId) {
        return false
      }
      const typed = name.trim()
      if (onPhone?.profile.name === typed) {
        return !onPhone.needsOtherName
      }
      if (typed.length < MIN_NAME_LENGTH) {
        return true
      }
      const owner = await api.findByName(typed).catch(() => null)
      return owner === null || owner === exceptId
    },

    async signUp({ name, avatar, theme, password, secretQuestion, secretAnswer, ...details }) {
      const account: SavedAccount = {
        profile: { id: randomId(), name: name.trim(), avatar, theme },
        details,
        secretQuestion,
        password: await newHash(password),
        revision: 1,
        unsent: {
          signUp: {
            password: normalisePassword(password),
            secretAnswer: normalisePassword(secretAnswer),
            dateSignedUp: new Date().toISOString(),
          },
          // The API does not take them with the sign-up
          avatar: 1,
          theme: 1,
        },
      }
      await store.add(account, (accounts) => checkName(accounts, name))
      void sync()
      return toProfile(account)
    },

    async logIn(name, password) {
      const account = await find(name)
      if (!account) {
        return logInOnline(name, password)
      }
      if (!(await isPassword(password, account.password))) {
        return logInAgain(account, password)
      }
      void refresh(account, password)
      return { ok: true, profile: toProfile(account) }
    },

    async getDetails(id) {
      return (await get(id)).details
    },

    async getPeriodHistory(id) {
      return (await store.periods(id)) ?? NO_HISTORY
    },

    async updateProfile(id, { name, avatar, theme, ...details }) {
      const others = (await store.accounts()).filter(({ profile }) => profile.id !== id)
      if (name !== undefined) {
        checkName(others, name)
      }
      const account = await store.update(id, (current) => {
        const revision = current.revision + 1
        const changed = changedDetails(current.details, details)
        const hasNewName = name !== undefined && name.trim() !== current.profile.name
        const info = [...changed, ...(hasNewName ? (['name'] as const) : [])]
        return {
          ...current,
          revision,
          profile: {
            id,
            name: name?.trim() ?? current.profile.name,
            avatar: avatar ?? current.profile.avatar,
            theme: theme ?? current.profile.theme,
          },
          details: { ...current.details, ...details },
          needsOtherName: current.needsOtherName && !hasNewName,
          unsent: {
            ...current.unsent,
            ...(info.length > 0 && {
              info: {
                ...current.unsent.info,
                ...Object.fromEntries(info.map((one) => [one, revision])),
              },
            }),
            ...(avatar && { avatar: revision }),
            ...(theme && { theme: revision }),
          },
        }
      })
      if (!account) {
        throw new Error('This account does not exist')
      }
      void sync()
      return toProfile(account)
    },

    async deleteAccount(id, password) {
      if (!(await isPassword(password, (await get(id)).password))) {
        return { ok: false, reason: 'wrong_password' }
      }
      await store.remove(id, ({ token, unsent: { signUp } }) => {
        if (token) {
          return { id, token }
        }
        return signUp?.sentAs ? { id, names: signUp.sentAs, password: signUp.password } : undefined
      })
      void sync()
      return { ok: true }
    },

    sync,

    onChange(listener) {
      listeners.add(listener)
      return () => void listeners.delete(listener)
    },
  }
}

const toProfile = ({ profile, unsent, needsOtherName = false }: SavedAccount): Profile => ({
  ...profile,
  savedOnline: !unsent.signUp,
  needsOtherName,
})

const hasName = ({ profile }: SavedAccount, name: string) =>
  normaliseName(profile.name) === normaliseName(name)

const isWaiting = ({ unsent }: SavedAccount) =>
  !!(unsent.signUp || unsent.info || unsent.avatar || unsent.theme)

/** A province means nothing without its country, so they go together */
function changedDetails(before: Details, after: Partial<Details>) {
  const names = Object.keys(after) as (keyof Details)[]
  const changed = names.filter((name) => after[name] !== before[name])
  const isPlace = (name: keyof Details) => name === 'country' || name === 'province'
  return changed.some(isPlace) ? [...new Set([...changed, ...names.filter(isPlace)])] : changed
}

const pick = <T extends object, K extends keyof T>(values: T, names: K[]) =>
  Object.fromEntries(names.map((name) => [name, values[name]])) as Pick<T, K>

/** Keeps the revisions that are not the ones sent */
const withoutSent = <T extends Record<string, unknown>>(unsent: T, sent: Partial<T>) =>
  Object.fromEntries(
    Object.entries(unsent).map(([name, revision]) => [
      name,
      revision === sent[name] ? undefined : revision,
    ]),
  ) as Partial<T>

/** @throws When one of these accounts has this nickname. */
function checkName(accounts: SavedAccount[], name: string) {
  if (accounts.some((account) => hasName(account, name))) {
    throw new Error('This name is already used')
  }
}

/** What fails is tried again later, so there is nothing to tell */
async function ignoreFailure(action: () => Promise<unknown>) {
  try {
    await action()
  } catch {}
}

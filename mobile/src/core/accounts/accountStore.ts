import type { HashedPassword } from './passwords'
import type { Details, Profile } from './types'

/** An account on this phone. */
export type SavedAccount = {
  profile: Pick<Profile, 'id' | 'name' | 'avatar' | 'theme'>
  details: Details
  secretQuestion: string
  password: HashedPassword
  /** Given by the API once the account is saved online */
  token?: string
  /** Goes up with each change made on this phone */
  revision: number
  unsent: Unsent
  needsOtherName?: boolean
}

/** What the API does not have yet. The numbers are the revision of the latest change. */
type Unsent = {
  /** The password and the answer are needed to create the account, and are forgotten afterwards */
  signUp?: {
    password: string
    secretAnswer: string
    dateSignedUp: string
    /** The nicknames already tried: the account may exist online although no answer came */
    sentAs?: string[]
  }
  info?: Partial<Record<'name' | keyof Details, number>>
  avatar?: number
  theme?: number
}

/** An account that left the phone but may still be online. */
export type Deletion = { id: string } & ({ token: string } | { names: string[]; password: string })

type Saved = { account: SavedAccount } | { deletion: Deletion }

type SecureStorage = {
  getItem(key: string): Promise<string | null>
  setItem(key: string, value: string): Promise<void>
  deleteItem(key: string): Promise<void>
}

type PlainStorage = Pick<SecureStorage, 'getItem' | 'setItem'>

const IDS = 'oky-accounts'
const INSTALLED = 'oky-installed'
const keyOf = (id: string) => `oky-account-${id}`

/** Keeps the accounts on the phone. */
export type AccountStore = ReturnType<typeof createAccountStore>

/**
 * Keeps the accounts in the secure storage of the phone. Each has its own entry, because an entry
 * must stay small.
 *
 * @param storages.secure Keychain or Keystore. On iPhone it stays when the app is removed.
 * @param storages.plain Goes away with the app. It only tells whether the app was installed again.
 */
export function createAccountStore({
  secure,
  plain,
}: {
  secure: SecureStorage
  plain: PlainStorage
}) {
  let loaded: Promise<Map<string, Saved>> | undefined
  let lastWrite: Promise<unknown> = Promise.resolve()

  /** Read once. When it fails nothing is kept, so the next call reads again. */
  const load = () => {
    loaded ??= read().catch((error) => {
      loaded = undefined
      throw error
    })
    return loaded
  }

  async function read() {
    const ids = parse<string[]>(await secure.getItem(IDS)) ?? []
    if ((await plain.getItem(INSTALLED)) === null) {
      for (const id of ids) {
        await secure.deleteItem(keyOf(id))
      }
      await secure.deleteItem(IDS)
      await plain.setItem(INSTALLED, 'yes')
      return new Map<string, Saved>()
    }
    const found = new Map<string, Saved>()
    for (const id of ids) {
      const saved = parse<Saved>(await secure.getItem(keyOf(id)))
      if (saved) {
        found.set(id, saved)
      }
    }
    return found
  }

  /** One after the other, so two changes cannot undo each other */
  function write<T>(change: (all: Map<string, Saved>) => Promise<T>): Promise<T> {
    const result = lastWrite.then(async () => change(await load()))
    lastWrite = result.catch(() => {})
    return result
  }

  const saveIds = (ids: Iterable<string>) => secure.setItem(IDS, JSON.stringify([...ids]))

  async function put(all: Map<string, Saved>, id: string, saved: Saved) {
    await secure.setItem(keyOf(id), JSON.stringify(saved))
    if (!all.has(id)) {
      await saveIds([...all.keys(), id])
    }
    all.set(id, saved)
  }

  return {
    async accounts(): Promise<SavedAccount[]> {
      return [...(await load()).values()].flatMap((saved) =>
        'account' in saved ? [saved.account] : [],
      )
    },

    async deletions(): Promise<Deletion[]> {
      return [...(await load()).values()].flatMap((saved) =>
        'deletion' in saved ? [saved.deletion] : [],
      )
    },

    /** @param check Runs just before, and can throw: nothing can change in between. */
    add: (account: SavedAccount, check: (accounts: SavedAccount[]) => void = () => {}) =>
      write(async (all) => {
        check([...all.values()].flatMap((saved) => ('account' in saved ? [saved.account] : [])))
        await put(all, account.profile.id, { account })
      }),

    /** Undefined when the account is no longer on the phone. */
    update: (id: string, change: (account: SavedAccount) => SavedAccount) =>
      write(async (all) => {
        const saved = all.get(id)
        if (!saved || !('account' in saved)) {
          return undefined
        }
        const account = change(saved.account)
        await put(all, id, { account })
        return account
      }),

    /** Forgets the account. Give what is needed to delete it online, if it can be there. */
    remove: (id: string, toDeletion: (account: SavedAccount) => Deletion | undefined) =>
      write(async (all) => {
        const saved = all.get(id)
        const deletion = saved && 'account' in saved ? toDeletion(saved.account) : undefined
        if (deletion) {
          await put(all, id, { deletion })
        } else {
          await forget(all, id)
        }
      }),

    /** Once it is done online. */
    removeDeletion: (id: string) => write((all) => forget(all, id)),
  }

  async function forget(all: Map<string, Saved>, id: string) {
    await secure.deleteItem(keyOf(id))
    await saveIds([...all.keys()].filter((one) => one !== id))
    all.delete(id)
  }
}

/** Null when there is nothing, or when it is damaged */
function parse<T>(text: string | null): T | null {
  try {
    return JSON.parse(text ?? 'null') as T | null
  } catch {
    return null
  }
}

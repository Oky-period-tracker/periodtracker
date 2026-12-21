import { type PeriodHistory, readHistory } from '../periods/history'
import type { AvatarId, Details, Gender, Location, SignUpInput, ThemeId } from './types'

type Response = { status: number; ok: boolean; json(): Promise<unknown> }

type Options = {
  url: string
  request(
    url: string,
    options: {
      method: string
      headers: Record<string, string>
      body?: string
      signal: AbortSignal
    },
  ): Promise<Response>
  /** Those of this country */
  avatars: { id: AvatarId }[]
  timeout?: number
}

/** An account as the API knows it. The avatar and the theme are missing when nothing was chosen. */
export type OnlineAccount = {
  id: string
  /** Proves who we are in later requests */
  token: string
  details: Details
  secretQuestion: string
  avatar?: AvatarId
  theme?: ThemeId
  /** Missing when version 8 never saved it online */
  periods?: PeriodHistory
}

type SignUpRequest = Omit<SignUpInput, 'avatar' | 'theme' | 'secretQuestion' | keyof Details> &
  Details & { id: string; secretQuestion: string; dateSignedUp: string }

/** What is left out stays as it is online */
type InfoRequest = Partial<Details & { name: string }>

/** The API answered, but not what was hoped. Without any answer, the error is another one. */
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`The API answered ${status}`)
  }
}

/** Long enough for a slow connection */
const TIMEOUT = 30 * 1000
/** Somebody is waiting to continue */
const NAME_TIMEOUT = 5 * 1000

const genders: Gender[] = ['Female', 'Male', 'Other', 'Prefer not to say']
const locations: Location[] = ['Urban', 'Rural']
const themes: ThemeId[] = ['village', 'hills', 'mosaic', 'desert']

/** What version 8 saves when the country is not known */
const NO_COUNTRY = '00'

/** The part of packages/api that the app uses. */
export type AccountApi = ReturnType<typeof createAccountApi>

/**
 * Talks to packages/api.
 *
 * @param options.url Address of the API, without a slash at the end.
 * @param options.request `fetch` in the app.
 * @param options.avatars The avatars of this country.
 * @param options.timeout Milliseconds before a request is given up.
 */
export function createAccountApi({ url, request, avatars, timeout = TIMEOUT }: Options) {
  const toOnlineAccount = (answer: unknown) =>
    readAccount(
      answer,
      avatars.map(({ id }) => id),
    )

  async function call(
    path: string,
    { body, token, limit = timeout }: { body?: object; token?: string; limit?: number },
  ): Promise<unknown> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), limit)
    try {
      const response = await request(`${url}/account${path}`, {
        method: body ? 'POST' : 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body && JSON.stringify(body),
        signal: controller.signal,
      })
      if (!response.ok) {
        throw new ApiError(response.status)
      }
      return await response.json()
    } finally {
      clearTimeout(timer)
    }
  }

  return {
    /** The id of the account with this exact nickname, or null when it is free. */
    async findByName(name: string): Promise<string | null> {
      const path = `/info/${encodeURIComponent(name)}`
      try {
        const found = (await call(path, { limit: Math.min(timeout, NAME_TIMEOUT) })) as {
          id: string
        }
        return found.id
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return null
        }
        throw error
      }
    },

    /** Sending the same id and password again is safe: it gives the account already made. */
    async signUp({ id, ...account }: SignUpRequest): Promise<OnlineAccount> {
      const body = { ...account, preferredId: id, metadata: {} }
      return toOnlineAccount(await call('/signup', { body }))
    },

    /** Null when the nickname or the password is wrong. */
    async logIn(name: string, password: string): Promise<OnlineAccount | null> {
      try {
        return toOnlineAccount(await call('/login', { body: { name, password } }))
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          return null
        }
        throw error
      }
    },

    async editInfo(token: string, info: InfoRequest): Promise<void> {
      await call('/edit-info', { token, body: info })
    },

    /** Send only what changed: version 8 has an avatar that this version does not know. */
    async savePreferences(
      token: string,
      preferences: { avatar?: AvatarId; theme?: ThemeId },
    ): Promise<void> {
      await call('/preferences', { token, body: preferences })
    },

    /** Also succeeds when the account no longer exists. */
    async deleteAccount(token: string): Promise<void> {
      await call('/delete', { token, body: {} })
    },
  }
}

/** Leaves out what this version does not know, and the hash of the secret answer */
function readAccount(answer: unknown, avatars: AvatarId[]): OnlineAccount {
  const { appToken, user, store } = (answer ?? {}) as {
    appToken?: string
    user?: Record<string, unknown>
    store?: { appState?: { app?: Record<string, unknown> } } | null
  }
  if (!appToken || typeof user?.id !== 'string' || typeof user.dateOfBirth !== 'string') {
    throw new Error('The API did not send an account')
  }
  const { country, province } = user
  const app = store?.appState?.app
  const details: Details = {
    dateOfBirth: user.dateOfBirth.slice(0, 10),
    country: typeof country === 'string' && country !== NO_COUNTRY ? country : undefined,
    province: typeof province === 'string' ? province : undefined,
    location: known(locations, user.location),
    gender: known(genders, user.gender),
  }
  return {
    id: user.id,
    token: appToken,
    details,
    secretQuestion: String(user.secretQuestion ?? ''),
    avatar: known(avatars, app?.avatar),
    theme: known(themes, app?.theme),
    periods: readHistory(store?.appState),
  }
}

const known = <T>(values: T[], value: unknown) => values.find((one) => one === value)

import { createAccountApi } from '../../src/core/accounts/accountApi'
import { createAccountService } from '../../src/core/accounts/accountService'
import { createAccountStore } from '../../src/core/accounts/accountStore'
import { type Avatar, avatars as defaultAvatars } from '../../src/ui/avatars'

type User = {
  id: string
  name: string
  password: string
  store?: {
    storeVersion: number
    appState: { app?: object; prediction?: object; verifiedDates?: object }
  } | null
  [key: string]: unknown
}

type Options = { method: string; headers: Record<string, string>; body?: string }

/** Answers like packages/api, for the parts the app uses */
export function createFakeServer() {
  const users: User[] = []
  const requests: { path: string; body: Record<string, unknown> }[] = []
  const server = {
    users,
    requests,
    isOnline: true,
    /** The server does the work, but the phone never hears about it */
    losesAnswers: false,
    /** Runs before a request is answered */
    onRequest: undefined as undefined | ((path: string) => unknown),
    request: async (url: string, { headers, body: text }: Options) => {
      const path = url.replace('https://api.test/account', '')
      if (!server.isOnline) {
        throw new TypeError('Network request failed')
      }
      const body = text ? JSON.parse(text) : {}
      requests.push({ path, body })
      const [status, answer] = handle(path, body, headers.Authorization?.replace('Bearer ', ''))
      await server.onRequest?.(path)
      if (server.losesAnswers) {
        throw new TypeError('Network request failed')
      }
      return { status, ok: status < 300, json: async () => JSON.parse(JSON.stringify(answer)) }
    },
  }

  const logInAnswer = ({ name: _, password: __, store = null, ...user }: User) => ({
    appToken: `token-${user.id}`,
    user: { ...user, secretAnswer: 'hash-of-the-answer' },
    store,
  })

  const handle = (path: string, body: Record<string, any>, token?: string): [number, unknown] => {
    const named = users.find(({ name }) => name === body.name)
    const me = users.find(({ id }) => `token-${id}` === token)
    if (path.startsWith('/info/')) {
      const found = users.find(({ name }) => name === decodeURIComponent(path.slice(6)))
      return found ? [200, { id: found.id }] : [404, {}]
    }
    if (path === '/signup') {
      const known = users.find(({ id }) => id === body.preferredId)
      if (known) {
        return known.password === body.password ? [200, logInAnswer(known)] : [400, {}]
      }
      if (named) {
        return [409, {}]
      }
      const { preferredId, ...values } = body
      const user = { ...values, id: preferredId } as User
      users.push(user)
      return [200, logInAnswer(user)]
    }
    if (path === '/login') {
      return named?.password === body.password ? [200, logInAnswer(named!)] : [401, {}]
    }
    if (path === '/delete') {
      if (me) {
        users.splice(users.indexOf(me), 1)
      }
      return [200, {}]
    }
    if (!me) {
      return [500, {}]
    }
    if (path === '/edit-info') {
      if (named && named !== me) {
        return [409, {}]
      }
      Object.assign(me, body)
      return [200, {}]
    }
    if (path === '/preferences') {
      const { storeVersion = 0, appState } = me.store ?? {}
      me.store = { storeVersion, appState: { ...appState, app: { ...appState?.app, ...body } } }
      return [200, {}]
    }
    return [404, {}]
  }
  return server
}

/** The storage of a phone. Keep it and open the app again to see what was saved. */
export function createFakePhone(
  server: ReturnType<typeof createFakeServer>,
  avatars: Avatar[] = defaultAvatars,
) {
  const storage = () => {
    const values = new Map<string, string>()
    return {
      values,
      getItem: jest.fn(async (key: string) => values.get(key) ?? null),
      setItem: jest.fn(async (key: string, value: string) => void values.set(key, value)),
      deleteItem: jest.fn(async (key: string) => void values.delete(key)),
    }
  }
  const secure = storage()
  const plain = storage()
  return {
    secure,
    plain,
    openApp: () =>
      createAccountService({
        store: createAccountStore({ secure, plain }),
        api: createAccountApi({ url: 'https://api.test', request: server.request, avatars }),
        defaultAvatar: avatars[0].id,
        randomId: () => `id-${Math.random()}`,
        randomBytes: (count) => Uint8Array.from({ length: count }, () => Math.random() * 256),
      }),
  }
}

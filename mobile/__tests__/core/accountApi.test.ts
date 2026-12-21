import { createAccountApi } from '../../src/core/accounts/accountApi'

test('a server that never answers is given up', async () => {
  const request = jest.fn(
    (_: string, { signal }: { signal: AbortSignal }) =>
      new Promise<never>((_resolve, reject) =>
        signal.addEventListener('abort', () => reject(new Error('aborted'))),
      ),
  )
  const api = createAccountApi({ url: '', request, avatars: [], timeout: 10 })
  await expect(api.logIn('Ari', 'oky')).rejects.toThrow()
})

test('an answer that is not an account is an error, not a log-in', async () => {
  const request = async () => ({ status: 200, ok: true, json: async () => ({ hello: 1 }) })
  const api = createAccountApi({ url: '', request, avatars: [] })
  await expect(api.logIn('Ari', 'oky')).rejects.toThrow()
})

test('an error never contains the password', async () => {
  const request = async () => ({ status: 500, ok: false, json: async () => ({}) })
  const api = createAccountApi({ url: '', request, avatars: [] })
  const error = await api.logIn('Ari', 'mypassword').catch((reason) => reason)
  expect(error.status).toBe(500)
  expect(String(error)).not.toContain('mypassword')
})

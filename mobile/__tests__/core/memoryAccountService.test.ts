import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import type { SignUpInput } from '../../src/core/accounts/types'

const input: SignUpInput = {
  name: 'Ari',
  avatar: 'ari',
  theme: 'hills',
  dateOfBirth: '2012-12-16',
  country: 'MA',
  province: '1',
  location: 'Urban',
  gender: 'Female',
  password: 'secret',
  secretQuestion: 'secret_word',
  secretAnswer: 'mango',
}

test('a new account is listed with a trimmed name, only on this phone', async () => {
  const accounts = createMemoryAccountService()
  await accounts.signUp({ ...input, name: ' Ari ' })

  expect(await accounts.listProfiles()).toMatchObject([{ name: 'Ari', savedOnline: false }])
})

test('a name already used is not available, whatever its capitals and spaces', async () => {
  const accounts = createMemoryAccountService()
  await accounts.signUp(input)

  expect(await accounts.isNameAvailable(' ARI ')).toBe(false)
  expect(await accounts.isNameAvailable('Nur')).toBe(true)
  await expect(accounts.signUp({ ...input, name: 'ari' })).rejects.toThrow()
})

test('logging in needs the right password', async () => {
  const accounts = createMemoryAccountService()
  await accounts.signUp({ ...input, password: 'Secret' })

  expect(await accounts.logIn('ari', ' SECRET ')).toMatchObject({
    ok: true,
    profile: { name: 'Ari' },
  })
  expect(await accounts.logIn('ari', 'wrong')).toEqual({ ok: false, reason: 'wrong_credentials' })
  expect(await accounts.logIn('nobody', 'secret')).toEqual({
    ok: false,
    reason: 'wrong_credentials',
  })
})

test('listed profiles never contain the password or the secret answer', async () => {
  const accounts = createMemoryAccountService()
  await accounts.signUp(input)

  const listed = JSON.stringify(await accounts.listProfiles())
  expect(listed).not.toContain('secret')
  expect(listed).not.toContain('mango')
})

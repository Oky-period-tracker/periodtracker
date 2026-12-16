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

test('a profile and its details can be changed', async () => {
  const accounts = createMemoryAccountService()
  const { id } = await accounts.signUp(input)

  const changed = await accounts.updateProfile(id, {
    name: ' Nur ',
    theme: 'desert',
    country: 'FR',
  })

  expect(changed).toMatchObject({ id, name: 'Nur', theme: 'desert', avatar: 'ari' })
  expect(await accounts.listProfiles()).toEqual([changed])
  expect(await accounts.getDetails(id)).toEqual({
    dateOfBirth: '2012-12-16',
    country: 'FR',
    province: '1',
    location: 'Urban',
    gender: 'Female',
  })
  expect(await accounts.logIn('nur', 'secret')).toMatchObject({ ok: true })
})

test('a profile can keep or re-case its own name, but not take another one', async () => {
  const accounts = createMemoryAccountService()
  const { id } = await accounts.signUp(input)
  await accounts.signUp({ ...input, name: 'Nur' })

  expect(await accounts.isNameAvailable('ARI', id)).toBe(true)
  expect(await accounts.isNameAvailable('nur', id)).toBe(false)
  expect(await accounts.updateProfile(id, { name: 'ARI' })).toMatchObject({ name: 'ARI' })
  await expect(accounts.updateProfile(id, { name: 'nur' })).rejects.toThrow()
})

test('deleting an account needs its password', async () => {
  const accounts = createMemoryAccountService()
  const { id } = await accounts.signUp(input)
  await accounts.signUp({ ...input, name: 'Nur' })

  expect(await accounts.deleteAccount(id, 'wrong')).toEqual({ ok: false, reason: 'wrong_password' })
  expect(await accounts.listProfiles()).toHaveLength(2)

  expect(await accounts.deleteAccount(id, ' SECRET ')).toEqual({ ok: true })
  expect(await accounts.listProfiles()).toMatchObject([{ name: 'Nur' }])
})

test('an account created after a deletion has an id of its own', async () => {
  const accounts = createMemoryAccountService()
  const first = await accounts.signUp(input)
  const second = await accounts.signUp({ ...input, name: 'Nur' })
  await accounts.deleteAccount(first.id, 'secret')
  const third = await accounts.signUp({ ...input, name: 'Mar' })

  expect(third.id).not.toBe(second.id)
})

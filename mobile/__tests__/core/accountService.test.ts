import type { SignUpInput } from '../../src/core/accounts/types'
import { createFakePhone, createFakeServer } from '../helpers/fakeServer'

const ari: SignUpInput = {
  name: 'Ari',
  avatar: 'nur',
  theme: 'hills',
  dateOfBirth: '2012-12-16',
  country: 'MA',
  province: '1',
  location: 'Urban',
  gender: 'Female',
  password: 'mypassword',
  secretQuestion: 'secret_word',
  secretAnswer: 'mango',
}

const setUp = () => {
  const server = createFakeServer()
  const phone = createFakePhone(server)
  return { server, phone, accounts: phone.openApp() }
}

/** Version 8 made this account, with period history */
const version8Account = () => ({
  id: 'old-id',
  name: 'Nadia',
  password: 'oky',
  dateOfBirth: '2010-05-06T00:00:00.000Z',
  gender: 'Other',
  location: 'Rural',
  country: 'FR',
  province: '0',
  secretQuestion: 'favourite_actor',
  metadata: { periodDates: [1] },
  store: {
    storeVersion: 3,
    appState: { app: { avatar: 'kuku', theme: 'desert', locale: 'fr' }, prediction: { a: 1 } },
  },
})

const paths = (server: ReturnType<typeof createFakeServer>) =>
  server.requests.map(({ path }) => path)

describe('signing up', () => {
  test('the account is on the phone at once, then saved online', async () => {
    const { server, accounts } = setUp()
    const changed = jest.fn()
    accounts.onChange(changed)

    expect(await accounts.signUp(ari)).toMatchObject({ name: 'Ari', savedOnline: false })
    await accounts.sync()

    expect(await accounts.listProfiles()).toMatchObject([
      { name: 'Ari', avatar: 'nur', theme: 'hills', savedOnline: true },
    ])
    expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({ savedOnline: true }))
    expect(server.users).toMatchObject([
      {
        name: 'Ari',
        password: 'mypassword',
        dateOfBirth: '2012-12-16',
        country: 'MA',
        province: '1',
        secretAnswer: 'mango',
        store: { appState: { app: { avatar: 'nur', theme: 'hills' } } },
      },
    ])
  })

  test('without internet, it works on the phone and is sent later', async () => {
    const { server, phone, accounts } = setUp()
    server.isOnline = false
    await accounts.signUp(ari)
    await accounts.sync()

    const reopened = phone.openApp()
    expect(await reopened.listProfiles()).toMatchObject([{ name: 'Ari', savedOnline: false }])
    expect(await reopened.logIn('ari', ' MyPassword ')).toMatchObject({ ok: true })
    expect(await reopened.logIn('ari', 'wrong')).toEqual({ ok: false, reason: 'wrong_credentials' })

    server.isOnline = true
    await reopened.sync()
    expect(await reopened.listProfiles()).toMatchObject([{ savedOnline: true }])
    expect(server.users).toHaveLength(1)
  })

  test('a lost answer does not create a second account, and later changes are not lost', async () => {
    const { server, accounts } = setUp()
    server.losesAnswers = true
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    expect(await accounts.listProfiles()).toMatchObject([{ savedOnline: false }])

    await accounts.updateProfile(id, { country: 'FR', province: '0' })
    server.losesAnswers = false
    await accounts.sync()
    expect(server.users).toMatchObject([{ id, country: 'FR', province: '0' }])
    expect(await accounts.listProfiles()).toMatchObject([{ savedOnline: true }])
  })

  test('a nickname used online by somebody else must be changed first', async () => {
    const { server, accounts } = setUp()
    server.isOnline = false
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.users.push({ id: 'other', name: 'Ari', password: 'x' })
    server.isOnline = true
    await accounts.sync()

    expect(await accounts.listProfiles()).toMatchObject([
      { savedOnline: false, needsOtherName: true },
    ])
    expect(await accounts.isNameAvailable('Ari', id)).toBe(false)
    expect(await accounts.logIn('Ari', 'mypassword')).toMatchObject({ ok: true })

    const requests = server.requests.length
    await accounts.sync()
    expect(server.requests).toHaveLength(requests) // it does not ask again and again

    await accounts.updateProfile(id, { name: 'Ariana' })
    await accounts.sync()
    const [profile] = await accounts.listProfiles()
    expect(profile).toMatchObject({ name: 'Ariana', savedOnline: true })
    expect(profile.needsOtherName).toBeFalsy()
  })

  test('two people on one phone cannot have the same nickname', async () => {
    const { accounts } = setUp()
    await accounts.signUp(ari)
    await expect(accounts.signUp({ ...ari, name: ' ARI ' })).rejects.toThrow()
  })
})

describe('what is kept on the phone', () => {
  test('nothing personal in plain storage, and no password once it is saved online', async () => {
    const { server, phone, accounts } = setUp()
    server.isOnline = false
    await accounts.signUp(ari)
    await accounts.sync()
    const everything = () => JSON.stringify([...phone.secure.values.values()])
    expect(everything()).toContain('mypassword') // needed to create the account online

    server.isOnline = true
    await accounts.sync()
    expect(everything()).not.toContain('mypassword')
    expect(everything()).not.toContain('mango')
    expect(everything()).not.toContain('hash-of-the-answer')
    expect(JSON.stringify([...phone.plain.values.entries()])).not.toContain('Ari')
  })

  test('installing the app again starts empty, even when secure storage was kept', async () => {
    const { phone, accounts } = setUp()
    await accounts.signUp(ari)
    await accounts.sync()
    phone.plain.values.clear()

    expect(await phone.openApp().listProfiles()).toEqual([])
    expect(JSON.stringify([...phone.secure.values.values()])).not.toContain('Ari')
  })

  test('when the storage cannot be read, nothing is erased', async () => {
    const { phone, accounts } = setUp()
    await accounts.signUp(ari)
    await accounts.sync()

    const reopened = phone.openApp()
    phone.secure.getItem.mockRejectedValueOnce(new Error('locked'))
    await expect(reopened.listProfiles()).rejects.toThrow()
    expect(await reopened.listProfiles()).toHaveLength(1)
  })

  test('one damaged account does not hide the others', async () => {
    const { phone, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.signUp({ ...ari, name: 'Nur' })
    await accounts.sync()
    const key = [...phone.secure.values.keys()].find((name) => name.includes(id))!
    phone.secure.values.set(key, '{"broken')
    expect(await phone.openApp().listProfiles()).toMatchObject([{ name: 'Nur' }])
  })

  test('signing up fails when the phone cannot save the account', async () => {
    const { phone, accounts } = setUp()
    phone.secure.setItem.mockRejectedValueOnce(new Error('full'))
    await expect(accounts.signUp(ari)).rejects.toThrow()
    expect(await accounts.listProfiles()).toEqual([])
  })
})

describe('logging in on a new phone', () => {
  test('a version 8 account comes with its choices and details', async () => {
    const { server, phone, accounts } = setUp()
    server.users.push(version8Account())

    const result = await accounts.logIn(' Nadia ', 'OKY')
    expect(result).toEqual({
      ok: true,
      profile: {
        id: 'old-id',
        name: 'Nadia',
        avatar: 'kuku',
        theme: 'desert',
        savedOnline: true,
        needsOtherName: false,
      },
    })
    expect(await accounts.getDetails('old-id')).toEqual({
      dateOfBirth: '2010-05-06',
      gender: 'Other',
      location: 'Rural',
      country: 'FR',
      province: '0',
    })

    server.isOnline = false
    expect(await phone.openApp().logIn('nadia', 'oky')).toMatchObject({ ok: true })
  })

  test('changes keep the period history, and only the changed choice is sent', async () => {
    const { server, accounts } = setUp()
    const old = version8Account()
    old.store.appState.app.avatar = 'friend' // only in version 8
    server.users.push(old)
    await accounts.logIn('Nadia', 'oky')
    await accounts.updateProfile('old-id', { theme: 'village', gender: 'Female' })
    await accounts.sync()

    expect(server.users[0]).toMatchObject({
      gender: 'Female',
      secretQuestion: 'favourite_actor',
      metadata: { periodDates: [1] },
      store: {
        storeVersion: 3,
        appState: { app: { avatar: 'friend', theme: 'village' }, prediction: { a: 1 } },
      },
    })
  })

  test('a country can have its own avatars', async () => {
    const server = createFakeServer()
    const avatars = [
      { id: 'amaya', name: 'Amaya', color: '#000' },
      { id: 'lulu', name: 'Lulu', color: '#000' },
    ]
    server.users.push(version8Account())
    const accounts = createFakePhone(server, avatars).openApp()
    expect(await accounts.logIn('Nadia', 'oky')).toMatchObject({ profile: { avatar: 'amaya' } })

    await accounts.updateProfile('old-id', { avatar: 'lulu' })
    await accounts.sync()
    expect(server.users[0].store).toMatchObject({ appState: { app: { avatar: 'lulu' } } })
    const otherPhone = createFakePhone(server, avatars).openApp()
    expect(await otherPhone.logIn('Nadia', 'oky')).toMatchObject({ profile: { avatar: 'lulu' } })
  })

  test('missing or unknown answers are left empty', async () => {
    const { server, accounts } = setUp()
    server.users.push({
      ...version8Account(),
      country: '00',
      province: null,
      gender: 'Unknown',
      store: null,
    })
    expect(await accounts.logIn('Nadia', 'oky')).toMatchObject({
      ok: true,
      profile: { avatar: 'ari', theme: 'village' },
    })
    expect(await accounts.getDetails('old-id')).toEqual({
      dateOfBirth: '2010-05-06',
      location: 'Rural',
    })
  })

  test('says what is wrong', async () => {
    const { server, accounts } = setUp()
    server.users.push(version8Account())
    expect(await accounts.logIn('Nadia', 'wrong')).toEqual({
      ok: false,
      reason: 'wrong_credentials',
    })
    server.isOnline = false
    expect(await accounts.logIn('Nadia', 'oky')).toEqual({ ok: false, reason: 'offline' })
  })
})

describe('logging in on a phone that knows the account', () => {
  const loggedInBefore = async () => {
    const all = setUp()
    all.server.users.push(version8Account())
    await all.accounts.logIn('Nadia', 'oky')
    await all.accounts.sync()
    return all
  }

  test('changes made on another phone arrive', async () => {
    const { server, accounts } = await loggedInBefore()
    Object.assign(server.users[0], { dateOfBirth: '2008-01-01T00:00:00.000Z' })
    const changed = jest.fn()
    accounts.onChange(changed)
    await accounts.logIn('Nadia', 'oky')
    await accounts.sync()
    expect(await accounts.getDetails('old-id')).toMatchObject({ dateOfBirth: '2008-01-01' })
    expect(changed).toHaveBeenCalledWith(expect.objectContaining({ id: 'old-id' }))
  })

  test('they do not replace changes that are still waiting', async () => {
    const { server, accounts } = await loggedInBefore()
    server.isOnline = false
    await accounts.updateProfile('old-id', { country: 'MA', province: '1' })
    await accounts.sync()
    server.isOnline = true
    await accounts.logIn('Nadia', 'oky')
    await accounts.sync()
    expect(await accounts.getDetails('old-id')).toMatchObject({ country: 'MA' })
    expect(server.users[0]).toMatchObject({ country: 'MA' })
  })

  test('a change made while the answer is on its way is not undone', async () => {
    const { server, accounts } = await loggedInBefore()
    server.onRequest = async (path) => {
      if (path === '/login') {
        server.onRequest = undefined
        await accounts.updateProfile('old-id', { country: 'MA' })
        await accounts.sync()
      }
    }
    await accounts.logIn('Nadia', 'oky')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(await accounts.getDetails('old-id')).toMatchObject({ country: 'MA' })
  })

  test('a change sent while the answer is on its way is not undone', async () => {
    const { server, accounts } = await loggedInBefore()
    server.isOnline = false
    await accounts.updateProfile('old-id', { country: 'MA', province: '1' })
    await accounts.sync()
    server.isOnline = true
    server.onRequest = async (path) => {
      if (path === '/login') {
        server.onRequest = undefined
        await accounts.sync()
      }
    }
    await accounts.logIn('Nadia', 'oky')
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(server.users[0]).toMatchObject({ country: 'MA' })
    expect(await accounts.getDetails('old-id')).toMatchObject({ country: 'MA' })
  })

  test('nor when logging in with a nickname changed on another phone', async () => {
    const { server, accounts } = await loggedInBefore()
    server.isOnline = false
    await accounts.updateProfile('old-id', { country: 'MA', province: '1' })
    await accounts.sync()
    server.isOnline = true
    server.users[0].name = 'Nadine'
    server.onRequest = async (path) => {
      if (path === '/login') {
        server.onRequest = undefined
        await accounts.sync()
      }
    }
    expect(await accounts.logIn('Nadine', 'oky')).toMatchObject({ profile: { name: 'Nadine' } })
    expect(await accounts.getDetails('old-id')).toMatchObject({ country: 'MA' })
  })

  test('a password changed on another phone works, also offline afterwards', async () => {
    const { server, accounts } = await loggedInBefore()
    server.users[0].password = 'newone'
    expect(await accounts.logIn('Nadia', 'newone')).toMatchObject({ ok: true })
    server.isOnline = false
    expect(await accounts.logIn('Nadia', 'newone')).toMatchObject({ ok: true })
    expect(await accounts.logIn('Nadia', 'oky')).toMatchObject({ ok: false })
  })
})

describe('a nickname changed later', () => {
  test('is refused when somebody else has it, and the rest is sent once it is changed', async () => {
    const { server, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.users.push({ ...version8Account(), name: 'Nur' })
    await accounts.updateProfile(id, { name: 'Nur', country: 'FR' })
    await accounts.sync()
    expect(await accounts.listProfiles()).toMatchObject([
      { name: 'Nur', savedOnline: true, needsOtherName: true },
    ])
    await accounts.updateProfile(id, { name: 'Nura' })
    await accounts.sync()
    expect(server.users[0]).toMatchObject({ name: 'Nura', country: 'FR' })
  })

  test('on another phone, opens the same account here', async () => {
    const { server, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.users[0].name = 'Ariana'
    expect(await accounts.logIn('Ariana', 'mypassword')).toMatchObject({
      ok: true,
      profile: { id },
    })
    expect(await accounts.listProfiles()).toMatchObject([{ id, name: 'Ariana' }])
  })
})

describe('sending changes', () => {
  test('only what changed is sent, so changes made on another phone stay', async () => {
    const { server, accounts } = setUp()
    server.users.push(version8Account())
    const otherPhone = createFakePhone(server).openApp()
    await accounts.logIn('Nadia', 'oky')
    await otherPhone.logIn('Nadia', 'oky')
    await otherPhone.updateProfile('old-id', { name: 'Nadine', gender: 'Female' })
    await otherPhone.sync()

    // The screen gives every answer, changed or not
    const details = await accounts.getDetails('old-id')
    await accounts.updateProfile('old-id', { name: 'Nadia', ...details, location: 'Urban' })
    await accounts.sync()

    expect(server.requests.at(-1)).toEqual({ path: '/edit-info', body: { location: 'Urban' } })
    expect(server.users[0]).toMatchObject({
      name: 'Nadine',
      gender: 'Female',
      location: 'Urban',
      secretQuestion: 'favourite_actor',
    })
  })

  test('the province goes with its country', async () => {
    const { server, accounts } = setUp()
    server.users.push(version8Account())
    await accounts.logIn('Nadia', 'oky')
    await accounts.updateProfile('old-id', { country: 'MA', province: '0' })
    await accounts.sync()
    expect(server.requests.at(-1)?.body).toEqual({ country: 'MA', province: '0' })
  })

  test('a nickname changed on another phone can be used while something else waits', async () => {
    const { server, accounts } = setUp()
    server.users.push(version8Account())
    await accounts.logIn('Nadia', 'oky')
    server.isOnline = false
    await accounts.updateProfile('old-id', { location: 'Urban' })
    await accounts.sync()
    server.users[0].name = 'Nadine'
    server.isOnline = true
    expect(await accounts.logIn('Nadine', 'oky')).toMatchObject({ profile: { name: 'Nadine' } })
    expect(await accounts.listProfiles()).toMatchObject([{ name: 'Nadine' }])
  })

  test('a change made during the sending is sent too', async () => {
    const { server, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.onRequest = async (path) => {
      if (path === '/edit-info') {
        server.onRequest = undefined
        await accounts.updateProfile(id, { country: 'DE' })
      }
    }
    await accounts.updateProfile(id, { country: 'FR' })
    await accounts.sync()
    expect(server.users[0]).toMatchObject({ country: 'DE' })
  })

  test('an account that fails does not block the others', async () => {
    const { server, accounts } = setUp()
    const first = await accounts.signUp(ari)
    await accounts.sync()
    server.users.length = 0 // deleted elsewhere: its changes fail
    await accounts.updateProfile(first.id, { country: 'FR' })
    await accounts.signUp({ ...ari, name: 'Nur' })
    await accounts.sync()
    expect(server.users).toMatchObject([{ name: 'Nur' }])
  })

  test('nothing is sent when nothing is waiting', async () => {
    const { server, accounts } = setUp()
    await accounts.signUp(ari)
    await accounts.sync()
    const requests = server.requests.length
    await accounts.sync()
    expect(server.requests).toHaveLength(requests)
  })
})

describe('checking a nickname', () => {
  test('also asks online, but works without internet', async () => {
    const { server, accounts } = setUp()
    server.users.push(version8Account())
    expect(await accounts.isNameAvailable('Nadia')).toBe(false)
    expect(await accounts.isNameAvailable('Nur & co')).toBe(true)
    expect(paths(server)).toContain('/info/Nur%20%26%20co')
    server.isOnline = false
    expect(await accounts.isNameAvailable('Nadia')).toBe(true)
  })

  test('a name this account still has online is its own', async () => {
    const { server, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.isOnline = false
    await accounts.updateProfile(id, { name: 'Ariana' })
    await accounts.sync()
    server.isOnline = true
    expect(await accounts.isNameAvailable('Ari', id)).toBe(true)
  })
})

describe('deleting', () => {
  test('needs the password, then deletes everywhere', async () => {
    const { server, phone, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    expect(await accounts.deleteAccount(id, 'wrong')).toEqual({
      ok: false,
      reason: 'wrong_password',
    })
    expect(await accounts.deleteAccount(id, 'mypassword')).toEqual({ ok: true })
    await accounts.sync()
    expect(server.users).toEqual([])
    expect(await accounts.listProfiles()).toEqual([])
    expect(JSON.stringify([...phone.secure.values.entries()])).not.toContain(id)
  })

  test('without internet, it leaves the phone at once and is deleted online later', async () => {
    const { server, phone, accounts } = setUp()
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.isOnline = false
    await accounts.deleteAccount(id, 'mypassword')
    await accounts.sync()
    expect(await accounts.listProfiles()).toEqual([])
    expect(JSON.stringify([...phone.secure.values.values()])).not.toContain('Ari')

    server.isOnline = true
    const reopened = phone.openApp()
    expect(await reopened.logIn('Ari', 'mypassword')).toMatchObject({ ok: false })
    await reopened.sync()
    expect(server.users).toEqual([])
    expect(JSON.stringify([...phone.secure.values.entries()])).not.toContain(id)
  })

  test('an account whose sign-up answer was lost is deleted online too', async () => {
    const { server, accounts } = setUp()
    server.losesAnswers = true
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    await accounts.deleteAccount(id, 'mypassword')
    server.losesAnswers = false
    await accounts.sync()
    expect(server.users).toEqual([])
  })

  test('also when the nickname was changed after the lost answer', async () => {
    const { server, accounts } = setUp()
    server.losesAnswers = true
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    server.losesAnswers = false
    server.isOnline = false
    await accounts.updateProfile(id, { name: 'Ariana' })
    await accounts.sync()
    await accounts.deleteAccount(id, 'mypassword')
    server.isOnline = true
    await accounts.sync()
    expect(server.users).toEqual([])
  })

  test('an account deleted while it waits for its turn is not created online', async () => {
    const { server, accounts } = setUp()
    server.isOnline = false
    await accounts.signUp(ari)
    const second = await accounts.signUp({ ...ari, name: 'Nur' })
    await accounts.sync()
    server.isOnline = true
    server.onRequest = async (path) => {
      if (path === '/signup') {
        server.onRequest = undefined
        await accounts.deleteAccount(second.id, 'mypassword')
      }
    }
    await accounts.sync()
    expect(server.users).toMatchObject([{ name: 'Ari' }])
    expect(paths(server).filter((path) => path === '/signup')).toHaveLength(1)
  })

  test('deleting during the sign-up leaves nothing online', async () => {
    const { server, accounts } = setUp()
    server.onRequest = async (path) => {
      if (path === '/signup') {
        server.onRequest = undefined
        const [{ id }] = await accounts.listProfiles()
        await accounts.deleteAccount(id, 'mypassword')
      }
    }
    await accounts.signUp(ari)
    await accounts.sync()
    expect(server.users).toEqual([])
    expect(await accounts.listProfiles()).toEqual([])
  })

  test('an account that never left the phone is not looked for online', async () => {
    const { server, phone, accounts } = setUp()
    server.users.push({ ...version8Account(), name: 'Ari', password: 'mypassword' })
    const { id } = await accounts.signUp(ari)
    await accounts.sync()
    await accounts.deleteAccount(id, 'mypassword')
    await accounts.sync()
    expect(server.users).toHaveLength(1) // somebody else's
    expect(paths(server)).not.toContain('/login')
    expect(JSON.stringify([...phone.secure.values.entries()])).not.toContain(id)
  })
})

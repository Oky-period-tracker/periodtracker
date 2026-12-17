import { OkyUser } from '../../../src/domain/oky/OkyUser'

const metadata = { periodDates: { date: '01/12/2026', mlGenerated: false, userVerified: true } }

const register = () =>
  OkyUser.register({
    id: '123e4567-e89b-42d3-a456-426614174000',
    name: 'Amina',
    dateOfBirth: new Date('2012-01-01'),
    gender: 'Female',
    location: 'Urban',
    country: 'MA',
    province: '1',
    plainPassword: 'secret',
    secretQuestion: 'favourite_actor',
    secretAnswer: 'a',
    dateSignedUp: '2026-01-01',
    dateAccountSaved: '2026-01-01',
    metadata,
  })

const version8Edit = {
  name: 'Amina',
  dateOfBirth: new Date('2011-01-01'),
  gender: 'Other' as const,
  location: 'Rural',
  secretQuestion: 'favourite_actor',
}

describe('editInfo', () => {
  it('changes the country and the province', async () => {
    const user = await register()
    await user.editInfo({ ...version8Edit, country: 'FR', province: '0' })
    expect([user.getCountry(), user.getProvince()]).toEqual(['FR', '0'])
  })

  it('keeps the country, the province and the metadata when they are left out', async () => {
    const user = await register()
    await user.editInfo(version8Edit)
    expect([user.getCountry(), user.getProvince()]).toEqual(['MA', '1'])
    expect(user.getMetadata()).toBe(metadata)
    expect(user.getLocation()).toBe('Rural')
  })

  it('changes only what is given', async () => {
    const user = await register()
    await user.editInfo({ province: '2' })
    expect(await user.hasName('Amina')).toBe(true)
    expect(user.getProvince()).toBe('2')
    expect([user.getGender(), user.getLocation()]).toEqual(['Female', 'Urban'])
    expect(user.getDateOfBirth()).toEqual(new Date('2012-01-01'))
    expect(user.getMemorableQuestion()).toBe('favourite_actor')
  })

  it('refuses an empty name', async () => {
    const user = await register()
    await expect(user.editInfo({ name: '' })).rejects.toThrow()
  })
})

describe('savePreferences', () => {
  const history = {
    app: { avatar: 'friend', theme: 'hills', locale: 'fr' },
    prediction: { history: [{ cycleLength: 28 }] },
    verifiedDates: { '2026-12-01': true },
  }

  it('changes only what is given, and keeps the period history', async () => {
    const user = await register()
    user.replaceStore(3, history)
    user.savePreferences({ theme: 'desert' })
    expect(user.getStore()).toEqual({
      storeVersion: 3,
      appState: { ...history, app: { avatar: 'friend', theme: 'desert', locale: 'fr' } },
    })
  })

  it('accepts any avatar, because each country has its own', async () => {
    const user = await register()
    user.replaceStore(3, history)
    user.savePreferences({ avatar: 'amaya' })
    expect(user.getStore()).toEqual({
      storeVersion: 3,
      appState: { ...history, app: { ...history.app, avatar: 'amaya' } },
    })
  })

  it('works for an account that saved nothing yet', async () => {
    const user = await register()
    user.savePreferences({ avatar: 'amaya', theme: 'village' })
    expect(user.getStore()).toEqual({
      storeVersion: 0,
      appState: { app: { avatar: 'amaya', theme: 'village' } },
    })
  })
})

it('recognises its own name', async () => {
  const user = await register()
  expect(await user.hasName('Amina')).toBe(true)
  expect(await user.hasName('amina')).toBe(false)
})

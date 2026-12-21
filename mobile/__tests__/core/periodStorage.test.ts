import { waitFor } from '@testing-library/react-native'

import { NO_HISTORY } from '../../src/core/periods/history'
import { createFakePhone, createFakeServer } from '../helpers/fakeServer'

/** An account of version 8, with period days as it saves them: { 20261003: true } */
const setUp = (days: Record<string, boolean> = { 20261003: true, 20261004: true }) => {
  const server = createFakeServer()
  const phone = createFakePhone(server)
  const setDays = (marked: Record<string, boolean>) => {
    server.users[0].store = {
      storeVersion: 3,
      appState: {
        verifiedDates: Object.fromEntries(
          Object.entries(marked).map(([day, periodDay]) => [day, { periodDay }]),
        ),
      },
    }
  }
  server.users.push({ id: 'old-id', name: 'Nadia', password: 'oky', dateOfBirth: '2010-05-06' })
  setDays(days)
  return { server, phone, accounts: phone.openApp(), setDays }
}

const kept = (phone: ReturnType<typeof createFakePhone>) =>
  [...phone.secure.values.keys()].filter((key) => key.startsWith('oky-periods'))

test('the periods arrive at log-in, and stay without internet', async () => {
  const { server, phone, accounts } = setUp({ 20261003: true, 20261004: true, 20261006: false })
  await accounts.logIn('Nadia', 'oky')
  const expected = {
    ...NO_HISTORY,
    periodDays: ['2026-10-03', '2026-10-04'],
    otherDays: ['2026-10-06'],
  }
  expect(await accounts.getPeriodHistory('old-id')).toEqual(expected)

  server.isOnline = false
  expect(await phone.openApp().getPeriodHistory('old-id')).toEqual(expected)
  expect(JSON.stringify([...phone.plain.values.entries()])).not.toContain('period')
})

test('reading the periods changes nothing online', async () => {
  const { server, accounts } = setUp()
  const before = JSON.stringify(server.users)
  await accounts.logIn('Nadia', 'oky')
  await accounts.sync()
  expect(JSON.stringify(server.users)).toBe(before)
  expect(server.requests.map(({ path }) => path)).toEqual(['/login'])
})

test('days added on another phone arrive at the next log-in, and the screens are told', async () => {
  const { accounts, setDays } = setUp()
  await accounts.logIn('Nadia', 'oky')
  setDays({ 20261031: true })
  // What a screen shows: it reads the periods again each time it is told
  let shown: string[] = []
  accounts.onChange(async ({ id }) => {
    shown = (await accounts.getPeriodHistory(id)).periodDays
  })
  await accounts.logIn('Nadia', 'oky')
  await waitFor(() => expect(shown).toEqual(['2026-10-31']))
})

test('ten years of periods fit in one entry of the secure storage', async () => {
  const days: Record<string, boolean> = {}
  for (let cycle = 0; cycle < 130; cycle++) {
    for (let day = 0; day < 5; day++) {
      const date = new Date(Date.UTC(2016, 0, 1 + cycle * 28 + day))
      days[date.toISOString().slice(0, 10).replaceAll('-', '')] = true
    }
  }
  const { phone, accounts } = setUp(days)
  await accounts.logIn('Nadia', 'oky')
  expect((await accounts.getPeriodHistory('old-id')).periodDays).toHaveLength(650)
  expect(phone.secure.values.get('oky-periods-old-id')!.length).toBeLessThan(2048)
})

test('an account without periods has an empty history', async () => {
  const { server, accounts } = setUp()
  server.users[0].store = null
  await accounts.logIn('Nadia', 'oky')
  expect(await accounts.getPeriodHistory('old-id')).toEqual(NO_HISTORY)
})

test('periods that cannot be saved do not stop the log-in', async () => {
  const { phone, accounts } = setUp()
  const save = phone.secure.setItem.getMockImplementation()!
  phone.secure.setItem.mockImplementation(async (key, value) => {
    if (key.startsWith('oky-periods')) {
      throw new Error('full')
    }
    return save(key, value)
  })
  expect(await accounts.logIn('Nadia', 'oky')).toMatchObject({ ok: true })
})

test('deleting the account erases the periods from the phone, also without internet', async () => {
  const { server, phone, accounts } = setUp()
  await accounts.logIn('Nadia', 'oky')
  expect(kept(phone)).toHaveLength(1)
  server.isOnline = false
  await accounts.deleteAccount('old-id', 'oky')
  expect(kept(phone)).toEqual([])
})

test('installing the app again erases the periods', async () => {
  const { phone, accounts } = setUp()
  await accounts.logIn('Nadia', 'oky')
  phone.plain.values.clear()
  await phone.openApp().listProfiles()
  expect(kept(phone)).toEqual([])
})

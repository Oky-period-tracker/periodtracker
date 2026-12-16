import { act, renderHook } from '@testing-library/react-native'

import { demoAccounts } from '../../src/core/accounts/demoAccounts'
import { SessionProvider, useSession } from '../../src/core/accounts/SessionContext'

const [ari, nadia] = demoAccounts.map(({ profile }) => profile)

const openSession = () => renderHook(useSession, { wrapper: SessionProvider })

test('a saved change is shown', async () => {
  const { result } = await openSession()
  await act(async () => result.current.open(ari))
  await act(async () => result.current.update({ ...ari, name: 'Arianna' }))
  expect(result.current.profile?.name).toBe('Arianna')
})

test('a change saved after logging out does not open the profile again', async () => {
  const { result } = await openSession()
  await act(async () => result.current.open(ari))
  await act(async () => result.current.close())
  await act(async () => result.current.update(ari))
  expect(result.current.profile).toBeNull()
})

test('a change saved after somebody else logged in does not replace them', async () => {
  const { result } = await openSession()
  await act(async () => result.current.open(nadia))
  await act(async () => result.current.update(ari))
  expect(result.current.profile).toBe(nadia)
})

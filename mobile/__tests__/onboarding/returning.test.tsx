import { act, fireEvent, screen, userEvent } from '@testing-library/react-native'

import { demoAccounts } from '../../src/core/accounts/demoAccounts'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import { button, heading, press, renderApp, type } from '../helpers/renderApp'

const renderWithProfiles = () => renderApp({ accounts: createMemoryAccountService(demoAccounts) })

test('without a profile on this phone, Oky explains and offers to log in or start', async () => {
  await renderApp()
  await press("I'm back")
  expect(await heading("We couldn't find your account on this device")).toBeTruthy()

  await press('Log in')
  expect(await heading('Welcome back!')).toBeTruthy()
  await press('Back')
  await press('Start a new account')
  expect(await heading('Before we begin')).toBeTruthy()
})

test('profiles are listed with where they are saved', async () => {
  await renderWithProfiles()
  await press("I'm back")

  expect(await heading("Who's using Oky?")).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Ari, Saved online' })).toBeTruthy()
  expect(
    screen.getByRole('button', { name: 'Nadia, Only on this phone. Go online to save it.' }),
  ).toBeTruthy()
})

test('a profile opens with its password only', async () => {
  await renderWithProfiles()
  await press("I'm back")
  await press('Ari, Saved online')
  await heading('Hi Ari!')

  await type('Your password', 'wrong')
  await press('Log in')
  expect(await screen.findByText('That password is not right. Try again.')).toBeTruthy()

  await type('Your password', 'OKY')
  expect(screen.queryByText('That password is not right. Try again.')).toBeNull()
  await press('Log in')
  expect(await heading('Welcome, Ari!')).toBeTruthy()
})

test('"New profile" starts a sign-up', async () => {
  await renderWithProfiles()
  await press("I'm back")
  await press('New profile')
  expect(await heading('Before we begin')).toBeTruthy()
})

test('logging in by nickname does not say which part is wrong', async () => {
  await renderWithProfiles()
  await press("I'm back")
  await userEvent.press(await screen.findByRole('link', { name: 'Log in' }))
  await heading('Welcome back!')

  await type('Your nickname', 'nobody')
  await type('Your password', 'oky')
  await press('Log in')
  expect(await screen.findByText('That nickname or password is not right. Try again.')).toBeTruthy()

  await type('Your nickname', 'ali')
  await press('Log in')
  expect(await heading('Welcome, Ali!')).toBeTruthy()
})

test('"I can\'t log in" is announced as coming soon', async () => {
  await renderApp()
  await press("I'm back")
  await press('Log in')
  await userEvent.press(await screen.findByRole('link', { name: "I can't log in" }))
  expect(await screen.findByText('Coming soon')).toBeTruthy()
})

test('a log-in that was left does not open the Feed later', async () => {
  const accounts = createMemoryAccountService(demoAccounts)
  let finish = () => {}
  jest.spyOn(accounts, 'logIn').mockImplementation(async () => {
    await new Promise<void>((resolve) => (finish = resolve))
    return { ok: true, profile: demoAccounts[0].profile }
  })
  await renderApp({ accounts })
  await press("I'm back")
  await press('Ari, Saved online')
  await type('Your password', 'oky')
  await fireEvent.press(button('Log in'))
  await press('Back')
  await press('Ali, Saved online')
  await heading('Hi Ali!')

  await act(async () => finish())

  expect(await heading('Hi Ali!')).toBeTruthy()
  expect(screen.queryByRole('header', { name: 'Welcome, Ari!' })).toBeNull()
})

test('when the profiles cannot be read, Oky says so and can try again', async () => {
  const accounts = createMemoryAccountService(demoAccounts)
  const listProfiles = jest.spyOn(accounts, 'listProfiles')
  await renderApp({ accounts })

  listProfiles.mockRejectedValueOnce(new Error('storage'))
  await press("I'm back")
  expect(await screen.findByText('Something went wrong. Please try again.')).toBeTruthy()

  listProfiles.mockResolvedValueOnce([demoAccounts[0].profile])
  listProfiles.mockRejectedValueOnce(new Error('storage'))
  await press("I'm back")
  await heading("Who's using Oky?")
  expect(await screen.findByText('Something went wrong. Please try again.')).toBeTruthy()

  await press('Try again')
  expect(await screen.findByRole('button', { name: 'Ari, Saved online' })).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
})

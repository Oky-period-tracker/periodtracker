import { act, fireEvent, screen } from '@testing-library/react-native'
import { BackHandler } from 'react-native'

import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import { dateOfBirthFromAge } from '../../src/core/accounts/rules'
import {
  button,
  fillAboutYou,
  goToAboutYou,
  heading,
  pick,
  press,
  renderApp,
  tab,
  type,
} from '../helpers/renderApp'

const setUp = async () => {
  const accounts = createMemoryAccountService()
  const signUp = jest.spyOn(accounts, 'signUp')
  await renderApp({ accounts })
  await goToAboutYou()
  await fillAboutYou()
  await press('Continue')
  await heading('Protect your account')
  return { accounts, signUp }
}

const fillProtect = async () => {
  await type('Choose a password', 'Secret')
  await type('Type it again', 'Secret')
  await pick('Choose a secret question', 'I want to choose a secret word')
  await type('Your answer', ' Mango ')
}

test('a short password and a mismatch are refused', async () => {
  await setUp()
  await fillProtect()
  expect(button('Continue')).toBeEnabled()

  await type('Type it again', 'Secrets')
  expect(await screen.findByText('Both passwords must be the same.')).toBeTruthy()
  expect(button('Continue')).toBeDisabled()

  await type('Choose a password', ' a ')
  expect(await screen.findByText('Use at least 3 characters.')).toBeTruthy()
  expect(button('Continue')).toBeDisabled()
})

test('every field is needed', async () => {
  await setUp()
  await fillProtect()
  await type('Your answer', '  ')
  expect(button('Continue')).toBeDisabled()
})

test('signing up creates the account and opens the Feed', async () => {
  const { accounts, signUp } = await setUp()
  await fillProtect()
  await press('Continue')

  expect(await heading('Welcome, Amina!')).toBeTruthy()
  expect(signUp).toHaveBeenCalledWith({
    name: 'Amina',
    avatar: 'nur',
    theme: 'mosaic',
    dateOfBirth: dateOfBirthFromAge(14, new Date()),
    country: 'MA',
    province: '0',
    location: 'Rural',
    gender: 'Prefer not to say',
    password: 'secret',
    secretQuestion: 'secret_word',
    secretAnswer: 'mango',
  })
  expect(await accounts.logIn('Amina', 'Secret')).toMatchObject({ ok: true })
  expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()
})

test('nothing of the sign-up is left for the next person', async () => {
  await setUp()
  await fillProtect()
  await press('Continue')
  await tab('Settings')
  await press('Switch profile or log out')
  await press('Yes, log out')
  await press('New profile')
  await goToAboutYou({ from: 'Before we begin' })

  expect(screen.getByLabelText('What should we call you?')).toHaveDisplayValue('')
})

test('a double tap creates one account', async () => {
  const { signUp } = await setUp()
  await fillProtect()
  let finish = () => {}
  const create = signUp.getMockImplementation()
  signUp.mockImplementation(async (input) => {
    await new Promise<void>((resolve) => (finish = resolve))
    return create
      ? create(input)
      : { id: '1', name: input.name, avatar: input.avatar, theme: input.theme, savedOnline: false }
  })

  await fireEvent.press(button('Continue'))
  await fireEvent.press(button('Continue'))
  finish()

  expect(await heading('Welcome, Amina!')).toBeTruthy()
  expect(signUp).toHaveBeenCalledTimes(1)
})

test('when signing up fails, the answers are kept', async () => {
  const { signUp } = await setUp()
  await fillProtect()
  signUp.mockRejectedValueOnce(new Error('no space left'))
  await press('Continue')

  expect(await screen.findByText('Something went wrong. Please try again.')).toBeTruthy()
  expect(screen.getByLabelText('Choose a password')).toHaveDisplayValue('Secret')

  await press('Continue')
  expect(await heading('Welcome, Amina!')).toBeTruthy()
})

test('nothing of an abandoned sign-up is left for the next person', async () => {
  await setUp()
  await fillProtect()
  await press('Go back')
  await heading('Tell us about you')
  await press('Go back')
  await heading('Your theme!')
  await press('Go back')
  await heading("Let's get started!")
  await press('Go back')
  await heading('Before we begin')
  await press('Back')
  await heading('Welcome to Oky!')

  await goToAboutYou()
  expect(screen.getByLabelText('What should we call you?')).toHaveDisplayValue('')
  await fillAboutYou({ name: 'Bella' })
  await press('Continue')
  expect(await screen.findByLabelText('Choose a password')).toHaveDisplayValue('')
  expect(screen.getByLabelText('Your answer')).toHaveDisplayValue('')
})

test('the screen cannot be left while the account is being created', async () => {
  const onHardwareBack = jest.spyOn(BackHandler, 'addEventListener')
  const { signUp } = await setUp()
  await fillProtect()
  let finish = () => {}
  signUp.mockImplementation(async ({ name, avatar, theme }) => {
    await new Promise<void>((resolve) => (finish = resolve))
    return { id: '1', name, avatar, theme, savedOnline: false }
  })

  await fireEvent.press(button('Continue'))
  expect(button('Continue')).toBeBusy()
  expect(button('Go back')).toBeDisabled()
  expect(onHardwareBack).toHaveBeenCalled()
  await act(async () => onHardwareBack.mock.calls.forEach(([, goBack]) => goBack({} as never)))
  expect(await heading('Protect your account')).toBeTruthy()

  await act(async () => finish())
  expect(await heading('Welcome, Amina!')).toBeTruthy()
})

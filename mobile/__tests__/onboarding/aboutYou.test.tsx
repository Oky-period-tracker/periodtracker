import { screen, userEvent } from '@testing-library/react-native'

import { demoAccounts } from '../../src/core/accounts/demoAccounts'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import {
  button,
  choose,
  fillAboutYou,
  goToAboutYou,
  heading,
  pick,
  press,
  renderApp,
  type,
} from '../helpers/renderApp'

test('an avatar and a theme are needed to continue', async () => {
  await renderApp()
  await press("Let's begin")
  await press('Agree and continue')
  await heading("Let's get started!")
  expect(button('Continue')).toBeDisabled()
  await choose('Shiko')
  await press('Continue')

  await heading('Your theme!')
  expect(button('Continue')).toBeDisabled()
  await choose('Desert')
  expect(button('Continue')).toBeEnabled()
})

test('"Make your own" is announced as coming soon and selects nothing', async () => {
  await renderApp()
  await press("Let's begin")
  await press('Agree and continue')
  await press('Make your own')
  expect(await screen.findByText('Coming soon')).toBeTruthy()
  await press('Close')
  expect(button('Continue')).toBeDisabled()
})

test('the province is asked once a country is chosen, and forgotten when the country changes', async () => {
  await renderApp()
  await goToAboutYou()
  expect(screen.queryByText('Which province do you live in?')).toBeNull()

  await fillAboutYou()
  expect(button('Continue')).toBeEnabled()

  await pick('Which country do you live in?', 'Zambia', 'zam')
  expect(button('Which province do you live in?: Select your province')).toBeTruthy()
  expect(button('Continue')).toBeDisabled()
})

test.each([
  ['Al', 'Use at least 3 characters.'],
  ['  A  ', 'Use at least 3 characters.'],
  [' AMINA', 'This nickname is already used. Choose another one.'],
])('the nickname "%s" is refused', async (name, error) => {
  const accounts = createMemoryAccountService([
    {
      profile: { id: '1', name: 'Amina', avatar: 'ari', theme: 'hills', savedOnline: true },
      details: demoAccounts[0].details,
      password: 'secret',
    },
  ])
  await renderApp({ accounts })
  await goToAboutYou()
  await fillAboutYou({ name: 'Somebody' })
  expect(button('Continue')).toBeEnabled()

  await type('What should we call you?', name)
  expect(await screen.findByText(error)).toBeTruthy()
  expect(button('Continue')).toBeDisabled()
})

test('going back keeps the answers', async () => {
  await renderApp()
  await goToAboutYou()
  await fillAboutYou()

  await press('Go back')
  await heading('Your theme!')
  expect(screen.getByRole('radio', { name: 'Mosaic' })).toBeChecked()
  await userEvent.press(button('Continue'))

  await heading('Tell us about you')
  expect(screen.getByLabelText('What should we call you?')).toHaveDisplayValue('Amina')
  expect(button('Which country do you live in?: Morocco')).toBeTruthy()
  expect(screen.getByRole('radio', { name: 'Prefer not to say' })).toBeChecked()
  expect(button('Continue')).toBeEnabled()
})

test('when the nickname cannot be checked, the sign-up goes on: it is checked again at the end', async () => {
  const accounts = createMemoryAccountService()
  jest.spyOn(accounts, 'isNameAvailable').mockRejectedValue(new Error('offline'))
  await renderApp({ accounts })
  await goToAboutYou()
  await fillAboutYou()

  expect(button('Continue')).toBeEnabled()
})

test('"Other" stays in the provinces when the search finds nothing', async () => {
  await renderApp()
  await goToAboutYou()
  await pick('Which country do you live in?', 'Morocco', 'moro')
  await pick('Which province do you live in?', 'Other', 'my small town')

  expect(button('Which province do you live in?: Other')).toBeTruthy()
})

test('Turkish onboarding finds Türkiye and Iğdır with an ASCII keyboard', async () => {
  await renderApp()
  await press('Language')
  await choose('Türkçe')
  await press('Confirm')
  await heading('Oky’ye hoş geldin!')
  await press('Başlayalım')
  await press('Kabul et ve devam et')
  await choose('Shiko')
  await press('Devam et')
  await choose('Çöl')
  await press('Devam et')
  await press('Hangi ülkede yaşıyorsun?: Ülkeni seç')
  await type('Ara', 'turkiye')
  await press('Türkiye')
  await press('Hangi ilde yaşıyorsun?: İlini seç')
  await type('Ara', 'igdir')
  await press('Iğdır')
  expect(button('Hangi ilde yaşıyorsun?: Iğdır')).toBeTruthy()
})

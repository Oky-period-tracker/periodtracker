import { act, screen } from '@testing-library/react-native'
import { AppState } from 'react-native'

import { createFakePhone, createFakeServer } from '../helpers/fakeServer'
import { item } from '../helpers/articles'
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
import { parseArticles } from '../../src/core/articles/articles'

const nadia = (birthYear = new Date().getFullYear() - 14) => ({
  id: 'old-id',
  name: 'Nadia',
  password: 'oky',
  dateOfBirth: `${birthYear}-01-01T00:00:00.000Z`,
  gender: 'Female',
  location: 'Urban',
  country: 'MA',
  province: '0',
  secretQuestion: 'favourite_actor',
})

const open = async (options: { articles?: Parameters<typeof renderApp>[0] } = {}) => {
  const server = createFakeServer()
  server.users.push(nadia())
  const phone = createFakePhone(server)
  await renderApp({ accounts: phone.openApp(), ...options.articles })
  return { server, phone }
}

const logInAs = async (name: string, password: string) => {
  await press("I'm back")
  await press('Log in')
  await type('Your nickname', name)
  await type('Your password', password)
  await press('Log in')
}

const signUp = async (name: string) => {
  await goToAboutYou()
  await fillAboutYou({ name })
  await press('Continue')
  await type('Choose a password', 'oky')
  await type('Type it again', 'oky')
  await pick('Choose a secret question', 'I want to choose a secret word')
  await type('Your answer', 'mango')
  await press('Continue')
  await heading(`Welcome, ${name}!`)
}

const backToTheApp = async () => {
  const listeners = jest.mocked(AppState.addEventListener).mock.calls
  await act(async () => listeners.forEach(([event, tell]) => event === 'change' && tell('active')))
}

beforeEach(() => {
  jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: () => {} } as never)
})

test('an account of another phone opens here, and stays', async () => {
  const { phone } = await open()
  await logInAs('Nadia', 'oky')
  expect(await heading('Welcome, Nadia!')).toBeTruthy()
  expect(await phone.openApp().listProfiles()).toMatchObject([{ name: 'Nadia' }])
})

test('logging in without internet says what to do, not that the password is wrong', async () => {
  const { server } = await open()
  server.isOnline = false
  await logInAs('Nadia', 'oky')
  expect(await screen.findByText('There is no internet. Connect, then try again.')).toBeTruthy()
})

test('wrong capitals get a hint', async () => {
  await open()
  await logInAs('nadia', 'oky')
  expect(await screen.findByText(/Check the capital letters/)).toBeTruthy()
})

test('signing up works without internet, and the settings show when it is saved online', async () => {
  const { server } = await open()
  server.isOnline = false
  await signUp('Amina')
  await tab('Settings')
  expect(button('Amina, Only on this phone · Edit my profile')).toBeTruthy()

  server.isOnline = true
  await backToTheApp()
  expect(
    await screen.findByRole('button', { name: 'Amina, Saved online · Edit my profile' }),
  ).toBeTruthy()
  expect(server.users).toHaveLength(2)
})

test('a nickname used online cannot be chosen', async () => {
  await open()
  await goToAboutYou()
  await fillAboutYou({ name: 'Nadia' })
  expect(await screen.findByText('This nickname is already used. Choose another one.')).toBeTruthy()
  expect(button('Continue')).toBeDisabled()
})

test('when the nickname turns out to be used online, the person can change it', async () => {
  const { server } = await open()
  server.isOnline = false
  await signUp('Amina')
  server.users.push({ ...nadia(), id: 'other', name: 'Amina' })
  server.isOnline = true
  await backToTheApp()

  await tab('Settings')
  await press('Amina, Choose another nickname to save it online · Edit my profile')
  expect(await screen.findByText('This nickname is already used. Choose another one.')).toBeTruthy()
  await type('What should we call you?', 'Aminata')
  await press('Save')
  expect(
    await screen.findByRole('button', { name: 'Aminata, Saved online · Edit my profile' }),
  ).toBeTruthy()
})

test('an old account without a country can add it', async () => {
  const { server } = await open()
  Object.assign(server.users[0], { country: '00', province: '0' })
  await logInAs('Nadia', 'oky')
  await heading('Welcome, Nadia!')
  await tab('Settings')
  await press('Nadia, Saved online · Edit my profile')
  await type('What should we call you?', 'Nadya')
  expect(button('Save')).toBeDisabled()
  await pick('Which country do you live in?', 'Morocco', 'moro')
  await pick('Which province do you live in?', 'Other', 'other')
  await press('Save')
  await heading('Settings')
  await screen.findByRole('button', { name: 'Nadya, Saved online · Edit my profile' })
  expect(server.users[0]).toMatchObject({ name: 'Nadya', country: 'MA', province: '0' })
})

test('the encyclopedia follows the age of the account, also when it arrives later', async () => {
  const articles = {
    readSaved: async () => null,
    download: async () =>
      parseArticles([
        item('all'),
        item('adults', {
          ageRestrictionLevel: 16,
          cat_id: 'b',
          category_title: 'For older readers',
        }),
      ]),
  }
  const { server } = await open({ articles: { articles } })
  await logInAs('Nadia', 'oky')
  await heading('Welcome, Nadia!')
  await tab('Encyclopedia')
  await screen.findByRole('button', { name: 'Puberty' })
  expect(screen.queryByRole('button', { name: 'For older readers' })).toBeNull()

  // Corrected on another phone, then logged in again here
  Object.assign(server.users[0], nadia(new Date().getFullYear() - 20))
  await tab('Settings')
  await press('Switch profile or log out')
  await press('Yes, log out')
  await press('Nadia, Saved online')
  await type('Your password', 'oky')
  await press('Log in')
  await tab('Encyclopedia')
  expect(await screen.findByRole('button', { name: 'For older readers' })).toBeTruthy()
})

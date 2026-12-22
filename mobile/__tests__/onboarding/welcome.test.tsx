import { screen, userEvent } from '@testing-library/react-native'

import { choose, heading, press, renderApp } from '../helpers/renderApp'

test('the app opens on Welcome', async () => {
  await renderApp()
  expect(await heading('Welcome to Oky!')).toBeTruthy()
})

test('the language changes only after Confirm', async () => {
  await renderApp()
  await press('Language')
  await choose('Français')
  expect(screen.getByRole('radio', { name: 'Français' })).toBeChecked()
  await press('Close')
  expect(await heading('Welcome to Oky!')).toBeTruthy()

  await press('Language')
  expect(screen.getByRole('radio', { name: 'English' })).toBeChecked()
  await choose('Français')
  await press('Confirm')
  expect(await heading('Bienvenue sur Oky !')).toBeTruthy()
})

test.each([
  ['Privacy Policy', 'Login information'],
  ['Terms and Conditions', 'User agreement'],
])('"%s" opens the document, and Back returns', async (name, section) => {
  await renderApp()
  await press("Let's begin")
  await heading('Before we begin')

  await userEvent.press(screen.getByRole('link', { name }))
  expect(await heading(name)).toBeTruthy()
  expect(screen.getByText(section)).toBeTruthy()

  await press('Back')
  expect(await heading('Before we begin')).toBeTruthy()
})

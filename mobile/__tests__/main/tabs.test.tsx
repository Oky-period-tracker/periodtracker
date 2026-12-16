import { screen } from '@testing-library/react-native'

import { heading, renderApp, renderAsAri, tab } from '../helpers/renderApp'

test('the onboarding has no tabs', async () => {
  await renderApp()
  await heading('Welcome to Oky!')
  expect(screen.queryByRole('tab')).toBeNull()
})

test('the app opens on the Feed, and each tab opens its section', async () => {
  await renderAsAri()
  expect(screen.getAllByRole('tab')).toHaveLength(4)
  expect(screen.getByRole('tab', { name: 'Feed' })).toBeSelected()
  expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

  await tab('Encyclopedia')
  expect(await heading('Encyclopedia')).toBeTruthy()
  expect(screen.getByRole('tab', { name: 'Encyclopedia' })).toBeSelected()
  expect(screen.getByRole('tab', { name: 'Feed' })).not.toBeSelected()

  await tab('Safe space')
  expect(await heading('Safe space')).toBeTruthy()

  await tab('Settings')
  expect(await heading('Settings')).toBeTruthy()
})

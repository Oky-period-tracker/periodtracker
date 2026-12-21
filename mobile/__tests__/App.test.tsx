import { render, screen } from '@testing-library/react-native'

import { App } from '../src/App'

test('opens on Welcome once the fonts are loaded', async () => {
  await render(<App />)

  expect(await screen.findByRole('header', { name: 'Welcome to Oky!' })).toBeTruthy()
})

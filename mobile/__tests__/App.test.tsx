import { render, screen } from '@testing-library/react-native'

import { App } from '../src/App'

test('opens on the home screen', async () => {
  await render(<App />)

  expect(await screen.findByRole('header', { name: 'Oky' })).toBeTruthy()
})

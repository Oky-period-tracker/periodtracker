import { render, screen, userEvent } from '@testing-library/react-native'

import { AppRoot } from '../../src/AppRoot'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import type { AccountService } from '../../src/core/accounts/types'

export const renderApp = ({
  accounts = createMemoryAccountService(),
}: { accounts?: AccountService } = {}) => render(<AppRoot accounts={accounts} />)

export const button = (name: string) => screen.getByRole('button', { name })

export const press = async (name: string) =>
  userEvent.press(await screen.findByRole('button', { name }))

export const choose = async (name: string) =>
  userEvent.press(await screen.findByRole('radio', { name }))

export const type = async (label: string, text: string) => {
  const field = await screen.findByLabelText(label)
  await userEvent.clear(field)
  await userEvent.type(field, text)
}

export const pick = async (field: string, option: string, search?: string) => {
  await userEvent.press(
    await screen.findByRole('button', { name: new RegExp(`^${escape(field)}:`) }),
  )
  if (search) {
    await type('Search', search)
  }
  await press(option)
}

export const heading = (name: string) => screen.findByRole('header', { name })

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

export const goToAboutYou = async () => {
  await press("Let's begin")
  await press('Agree and continue')
  await choose('Nur')
  await press('Continue')
  await choose('Mosaic')
  await press('Continue')
  await heading('Tell us about you')
}

export const fillAboutYou = async ({ name = 'Amina' } = {}) => {
  await type('What should we call you?', name)
  await pick('How old are you?', 'I am 14 years old')
  await pick('Which country do you live in?', 'Morocco', 'moro')
  await pick('Which province do you live in?', 'Other', 'other')
  await choose('Village')
  await choose('Prefer not to say')
}

import { render, screen, userEvent, waitFor } from '@testing-library/react-native'

import { AppRoot } from '../../src/AppRoot'
import { demoAccounts } from '../../src/core/accounts/demoAccounts'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import type { AccountService } from '../../src/core/accounts/types'
import type { ArticleService } from '../../src/core/articles/types'
import type { LegalServices } from '../../src/core/legal/types'
import { englishArticles } from './articles'
import { sampleLegal } from './legal'

const sampleArticles: ArticleService = {
  readSaved: async () => null,
  download: async () => englishArticles,
}

export const renderApp = ({
  accounts = createMemoryAccountService(),
  articles = sampleArticles,
  legal = sampleLegal,
}: { accounts?: AccountService; articles?: ArticleService; legal?: LegalServices } = {}) =>
  render(<AppRoot accounts={accounts} articles={articles} legal={legal} />)

export const button = (name: string) => screen.getByRole('button', { name })

/** A button can wait for a check, for example whether the nickname is free */
export const press = async (name: string) => {
  const found = await screen.findByRole('button', { name })
  await waitFor(() => expect(found).toBeEnabled())
  await userEvent.press(found)
}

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

export const goToAboutYou = async ({ from = 'Welcome' } = {}) => {
  if (from === 'Welcome') {
    await press("Let's begin")
  }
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

export const tab = async (name: string) => userEvent.press(await screen.findByRole('tab', { name }))

// 14 years old, but not born on today's day: calculating the date from the age would change it
const bornLongBeforeToday = () => {
  const today = new Date()
  const date = new Date(Date.UTC(today.getFullYear() - 14, today.getMonth(), today.getDate() - 100))
  return date.toISOString().slice(0, 10)
}

// Opens the app as Ari: saved online, avatar Ari, background Hills, 14 years old, in Morocco
export const renderAsAri = async ({
  articles,
  prepare,
}: { articles?: ArticleService; prepare?(accounts: AccountService): void } = {}) => {
  const accounts = createMemoryAccountService(
    demoAccounts.map((account) => ({
      ...account,
      details: { ...account.details, dateOfBirth: bornLongBeforeToday() },
    })),
  )
  prepare?.(accounts)
  await renderApp({ accounts, articles })
  await press("I'm back")
  await press('Ari, Saved online')
  await type('Your password', 'oky')
  await press('Log in')
  await heading('Welcome, Ari!')
  return accounts
}

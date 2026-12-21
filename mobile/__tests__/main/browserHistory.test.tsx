import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { render, screen } from '@testing-library/react-native'
import { type ReactNode, useEffect } from 'react'

import { AccountServiceProvider } from '../../src/core/accounts/AccountServiceContext'
import { demoAccounts } from '../../src/core/accounts/demoAccounts'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import { SessionProvider, useSession } from '../../src/core/accounts/SessionContext'
import type { Profile } from '../../src/core/accounts/types'
import { ArticlesProvider, useArticles } from '../../src/features/encyclopedia/ArticlesContext'
import { SignUpProvider } from '../../src/features/onboarding/SignUpContext'
import { I18nProvider } from '../../src/i18n/I18nProvider'
import { routes } from '../../src/navigation/routes'
import { englishArticles } from '../helpers/articles'
import { heading } from '../helpers/renderApp'

const App = createStaticNavigation(createNativeStackNavigator({ screens: routes }))
const accounts = createMemoryAccountService(demoAccounts)
const service = { readSaved: async () => null, download: async () => englishArticles }

// Going back happens later: the articles are already there
function LoggedIn({ as, children }: { as?: Profile; children: ReactNode }) {
  const { profile, open } = useSession()
  const { content: articles } = useArticles()
  useEffect(() => {
    if (as) {
      open(as)
    }
  }, [as, open])
  return articles && (profile || !as) ? children : null
}

// The browser's Back and Forward bring back the screens as they were
const returnTo = (main: object, as?: Profile) =>
  render(
    <I18nProvider>
      <AccountServiceProvider value={accounts}>
        <SessionProvider>
          <ArticlesProvider service={service}>
            <SignUpProvider>
              <LoggedIn as={as}>
                <App initialState={{ routes: [{ name: 'Main', ...main }] }} />
              </LoggedIn>
            </SignUpProvider>
          </ArticlesProvider>
        </SessionProvider>
      </AccountServiceProvider>
    </I18nProvider>,
  )

const readingAs = (profileId: string) => ({
  params: { profileId },
  state: {
    index: 1,
    routes: [
      { name: 'Feed' },
      {
        name: 'Encyclopedia',
        state: {
          index: 1,
          routes: [
            { name: 'EncyclopediaHome' },
            { name: 'EncyclopediaCategory', params: { categoryId: 'mind' } },
          ],
        },
      },
    ],
  },
})

test('when nobody is logged in, the tabs show the first screen', async () => {
  await returnTo({})
  expect(await heading('Welcome to Oky!')).toBeTruthy()
  expect(screen.queryByRole('tab')).toBeNull()
})

test('a person comes back to what they were reading', async () => {
  const [ari] = await accounts.listProfiles()
  await returnTo(readingAs(ari.id), ari)
  expect(await heading('Mental health')).toBeTruthy()
})

test('the next person does not see what the last one was reading', async () => {
  const [ari, ali] = await accounts.listProfiles()
  await returnTo(readingAs(ari.id), ali)
  expect(await heading(`Welcome, ${ali.name}!`)).toBeTruthy()
  expect(screen.queryByRole('header', { name: 'Mental health' })).toBeNull()
})

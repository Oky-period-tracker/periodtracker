import { createStaticNavigation } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { render, screen } from '@testing-library/react-native'

import { AccountServiceProvider } from '../../src/core/accounts/AccountServiceContext'
import { createMemoryAccountService } from '../../src/core/accounts/memoryAccountService'
import { SessionProvider } from '../../src/core/accounts/SessionContext'
import { SignUpProvider } from '../../src/features/onboarding/SignUpContext'
import { I18nProvider } from '../../src/i18n/I18nProvider'
import { routes } from '../../src/navigation/routes'
import { heading } from '../helpers/renderApp'

const App = createStaticNavigation(createNativeStackNavigator({ screens: routes }))

// The browser's Back does this after logging out
test('opening the tabs when nobody is logged in shows the first screen', async () => {
  await render(
    <I18nProvider>
      <AccountServiceProvider value={createMemoryAccountService()}>
        <SessionProvider>
          <SignUpProvider>
            <App initialState={{ routes: [{ name: 'Main' }] }} />
          </SignUpProvider>
        </SessionProvider>
      </AccountServiceProvider>
    </I18nProvider>,
  )
  expect(await heading('Welcome to Oky!')).toBeTruthy()
  expect(screen.queryByRole('tab')).toBeNull()
})

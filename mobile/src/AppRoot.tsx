import { StatusBar } from 'expo-status-bar'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AccountServiceProvider } from './core/accounts/AccountServiceContext'
import { SessionProvider } from './core/accounts/SessionContext'
import type { AccountService } from './core/accounts/types'
import { SignUpProvider } from './features/onboarding/SignUpContext'
import { I18nProvider } from './i18n/I18nProvider'
import { Navigation } from './navigation/Navigation'

export function AppRoot({ accounts }: { accounts: AccountService }) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <I18nProvider>
          <AccountServiceProvider value={accounts}>
            <SessionProvider>
              <SignUpProvider>
                <StatusBar style="dark" />
                <Navigation />
              </SignUpProvider>
            </SessionProvider>
          </AccountServiceProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})

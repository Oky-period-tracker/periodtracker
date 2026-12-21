import { StatusBar } from 'expo-status-bar'
import { StyleSheet } from 'react-native'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { AccountServiceProvider } from './core/accounts/AccountServiceContext'
import { AccountSync } from './core/accounts/AccountSync'
import { SessionProvider } from './core/accounts/SessionContext'
import type { AccountService } from './core/accounts/types'
import type { ArticleService } from './core/articles/types'
import type { LegalServices } from './core/legal/types'
import { ArticlesProvider } from './features/encyclopedia/ArticlesContext'
import { LegalProvider } from './features/legal/LegalContext'
import { SignUpProvider } from './features/onboarding/SignUpContext'
import { I18nProvider } from './i18n/I18nProvider'
import { Navigation } from './navigation/Navigation'

type Props = { accounts: AccountService; articles: ArticleService; legal: LegalServices }

/** The whole app around its services. The tests render it with services of their own. */
export function AppRoot({ accounts, articles, legal }: Props) {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <I18nProvider>
          <AccountServiceProvider value={accounts}>
            <ArticlesProvider service={articles}>
              <LegalProvider services={legal}>
                <SessionProvider>
                  <AccountSync />
                  <SignUpProvider>
                    <StatusBar style="dark" />
                    <Navigation />
                  </SignUpProvider>
                </SessionProvider>
              </LegalProvider>
            </ArticlesProvider>
          </AccountServiceProvider>
        </I18nProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
})

import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold'
import { Quicksand_600SemiBold } from '@expo-google-fonts/quicksand/600SemiBold'
import { Quicksand_700Bold } from '@expo-google-fonts/quicksand/700Bold'
import { Roboto_400Regular } from '@expo-google-fonts/roboto/400Regular'
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Crypto from 'expo-crypto'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect } from 'react'

import { AppRoot } from './AppRoot'
import { createAccountApi } from './core/accounts/accountApi'
import { createAccountService } from './core/accounts/accountService'
import { createAccountStore } from './core/accounts/accountStore'
import { demoAccounts } from './core/accounts/demoAccounts'
import { createMemoryAccountService } from './core/accounts/memoryAccountService'
import { secureStorage } from './core/accounts/secureStorage'
import { createArticleService } from './core/articles/articleService'
import type { CmsOptions } from './core/downloads/downloadService'
import { createLegalServices } from './core/legal/legalServices'
import { avatars } from './ui/avatars'
import { API_URL, CMS_URL } from './config'

void SplashScreen.preventAutoHideAsync()

/**
 * EXPO_PUBLIC_DEMO_PROFILES=1 starts with profiles already on the phone, and sends nothing to the
 * API. In development only.
 */
const hasDemoProfiles = __DEV__ && process.env.EXPO_PUBLIC_DEMO_PROFILES === '1'

const accounts = hasDemoProfiles
  ? createMemoryAccountService(demoAccounts)
  : createAccountService({
      store: createAccountStore({ secure: secureStorage, plain: AsyncStorage }),
      api: createAccountApi({
        url: API_URL,
        request: (url, options) => fetch(url, options),
        avatars,
      }),
      defaultAvatar: avatars[0].id,
      randomId: Crypto.randomUUID,
      randomBytes: Crypto.getRandomBytes,
    })

const cms: CmsOptions = {
  url: CMS_URL,
  storage: AsyncStorage,
  request: (url, options) => fetch(url, options),
}
const articles = createArticleService(cms)
const legal = createLegalServices(cms)

/**
 * Starts the app: loads the fonts, then connects the screens to the accounts, the
 * articles and the legal texts.
 */
export function App() {
  const [fontsLoaded, fontsError] = useFonts({
    Roboto_400Regular,
    Roboto_700Bold,
    Nunito_800ExtraBold,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  })
  // Without the fonts, the app still works with those of the phone
  const isReady = fontsLoaded || fontsError !== null

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync()
    }
  }, [isReady])

  return isReady ? <AppRoot accounts={accounts} articles={articles} legal={legal} /> : null
}

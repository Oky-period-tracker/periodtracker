import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold'
import { Roboto_400Regular } from '@expo-google-fonts/roboto/400Regular'
import { Roboto_700Bold } from '@expo-google-fonts/roboto/700Bold'
import { useFonts } from 'expo-font'
import * as SplashScreen from 'expo-splash-screen'
import { useEffect, useState } from 'react'

import { AppRoot } from './AppRoot'
import { demoAccounts } from './core/accounts/demoAccounts'
import { createMemoryAccountService } from './core/accounts/memoryAccountService'

void SplashScreen.preventAutoHideAsync()

// EXPO_PUBLIC_DEMO_PROFILES=1 starts with profiles already on the phone, in development only
const hasDemoProfiles = __DEV__ && process.env.EXPO_PUBLIC_DEMO_PROFILES === '1'

export function App() {
  const [accounts] = useState(() => createMemoryAccountService(hasDemoProfiles ? demoAccounts : []))
  const [fontsLoaded, fontsError] = useFonts({
    Roboto_400Regular,
    Roboto_700Bold,
    Nunito_800ExtraBold,
  })
  // Without the fonts, the app still works with those of the phone
  const isReady = fontsLoaded || fontsError !== null

  useEffect(() => {
    if (isReady) {
      void SplashScreen.hideAsync()
    }
  }, [isReady])

  return isReady ? <AppRoot accounts={accounts} /> : null
}

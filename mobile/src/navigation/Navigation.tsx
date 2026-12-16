import { createStaticNavigation, type StaticParamList } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { routes } from './routes'

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Home',
  screenOptions: { headerShown: false },
  screens: routes,
})

const StaticNavigation = createStaticNavigation(RootStack)

export function Navigation() {
  return <StaticNavigation linking={{ enabled: 'auto', prefixes: [] }} />
}

type RootStackParamList = StaticParamList<typeof RootStack>

// Types useNavigation() and links everywhere in the app
declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}

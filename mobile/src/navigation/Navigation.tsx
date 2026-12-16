import {
  createStaticNavigation,
  getPathFromState,
  type StaticParamList,
} from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'

import { routes } from './routes'

const RootStack = createNativeStackNavigator({
  initialRouteName: 'Welcome',
  screenOptions: { headerShown: false },
  screens: routes,
})

const StaticNavigation = createStaticNavigation(RootStack)

/**
 * A screen without its own URL shows only its name: its parameters can name the person.
 * The names must differ, or the browser's Back does not follow the screens.
 */
export const getAddress: typeof getPathFromState = (state, options) => {
  const { name } = state.routes[state.index ?? state.routes.length - 1]
  const route = routes[name as keyof typeof routes]
  return 'linking' in route ? getPathFromState(state, options) : `/${openScreen(state)}`
}

/** The tabs and the settings contain screens of their own */
function openScreen(state: Parameters<typeof getPathFromState>[0]): string {
  const route = state.routes[state.index ?? state.routes.length - 1]
  if (route.state) {
    return openScreen(route.state)
  }
  // The tabs open on the Feed, and have no state until they are on the screen
  return route.name === 'Main' ? 'Feed' : route.name
}

/** All screens. On the web, the address follows the open screen. */
export function Navigation() {
  return (
    <StaticNavigation linking={{ enabled: true, prefixes: [], getPathFromState: getAddress }} />
  )
}

type RootStackParamList = StaticParamList<typeof RootStack>

/** Types useNavigation() and links everywhere in the app */
declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}

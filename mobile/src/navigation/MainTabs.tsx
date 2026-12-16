import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import type { NavigationProp, ParamListBase, StaticParamList } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { type ReactNode, useEffect, useMemo } from 'react'

import { useSession } from '../core/accounts/SessionContext'
import { CategoryScreen } from '../features/encyclopedia/CategoryScreen'
import { EncyclopediaProvider } from '../features/encyclopedia/EncyclopediaContext'
import { EncyclopediaScreen } from '../features/encyclopedia/EncyclopediaScreen'
import { TopicScreen } from '../features/encyclopedia/TopicScreen'
import { LegalScreen } from '../features/legal/LegalScreen'
import { MyBackgroundScreen } from '../features/settings/MyBackgroundScreen'
import { MyFriendScreen } from '../features/settings/MyFriendScreen'
import { MyProfileScreen } from '../features/settings/MyProfileScreen'
import { SettingsScreen } from '../features/settings/SettingsScreen'
import { FeedPlaceholderScreen } from '../screens/FeedPlaceholderScreen'
import { SafeSpacePlaceholderScreen } from '../screens/SafeSpacePlaceholderScreen'
import { LayoutContext } from '../ui/LayoutContext'
import { startFrom } from './startFrom'
import { TabBar } from './TabBar'

const EncyclopediaStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  layout: ({ children }) => <EncyclopediaProvider>{children}</EncyclopediaProvider>,
  screens: {
    EncyclopediaHome: EncyclopediaScreen,
    EncyclopediaCategory: CategoryScreen,
    EncyclopediaTopic: TopicScreen,
  },
})

/** The screens of the encyclopedia, to type useNavigation() inside it. */
export type EncyclopediaParams = StaticParamList<typeof EncyclopediaStack>

const SettingsStack = createNativeStackNavigator({
  screenOptions: { headerShown: false },
  screens: {
    SettingsHome: SettingsScreen,
    MyProfile: MyProfileScreen,
    MyFriend: MyFriendScreen,
    MyBackground: MyBackgroundScreen,
    SettingsLegal: LegalScreen,
  },
})

/** The screens of the settings, to type useNavigation() inside them. */
export type SettingsParams = StaticParamList<typeof SettingsStack>

/** The app once logged in: four sections, with the tab bar always visible. */
export const MainTabs = createBottomTabNavigator({
  screenOptions: { headerShown: false },
  tabBar: (props) => <TabBar {...props} />,
  screens: {
    Feed: FeedPlaceholderScreen,
    Encyclopedia: EncyclopediaStack,
    SafeSpace: SafeSpacePlaceholderScreen,
    Settings: SettingsStack,
  },
})

type LayoutProps = {
  children: ReactNode
  navigation: Pick<NavigationProp<ParamListBase>, 'dispatch'>
}

/**
 * Nothing inside the tabs is rendered when nobody is logged in.
 * The browser's Back can still lead here after logging out: it then shows the first screen.
 */
function MainLayout({ children, navigation }: LayoutProps) {
  const { profile } = useSession()
  const theme = profile?.theme
  const layout = useMemo(() => theme && { theme, hasTabBar: true }, [theme])

  useEffect(() => {
    if (!theme) {
      navigation.dispatch(startFrom('Welcome'))
    }
  }, [navigation, theme])

  return layout && <LayoutContext.Provider value={layout}>{children}</LayoutContext.Provider>
}

/** React Navigation calls this as a function, so the hooks need a component of their own */
export const mainLayout = ({ children, navigation }: LayoutProps) => (
  <MainLayout navigation={navigation}>{children}</MainLayout>
)

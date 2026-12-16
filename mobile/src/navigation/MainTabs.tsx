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
import { startFrom, startTabs } from './startFrom'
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
  route: { params?: { profileId?: string } }
}

/**
 * The tabs are rendered only for the person who opened them.
 * After logging out, the browser's Back and Forward can still lead here: without anybody logged in
 * this shows the first screen, and for somebody else it starts from their own Feed.
 */
function MainLayout({ children, navigation, route }: LayoutProps) {
  const { profile } = useSession()
  const isTheirs = profile !== null && profile.id === route.params?.profileId
  const theme = profile?.theme
  const layout = useMemo(() => theme && { theme, hasTabBar: true }, [theme])

  useEffect(() => {
    if (!isTheirs) {
      navigation.dispatch(profile ? startTabs(profile) : startFrom('Welcome'))
    }
  }, [isTheirs, navigation, profile])

  return (
    isTheirs && layout && <LayoutContext.Provider value={layout}>{children}</LayoutContext.Provider>
  )
}

/** React Navigation calls this as a function, so the hooks need a component of their own */
export const mainLayout = ({ children, navigation, route }: LayoutProps) => (
  <MainLayout navigation={navigation} route={route}>
    {children}
  </MainLayout>
)

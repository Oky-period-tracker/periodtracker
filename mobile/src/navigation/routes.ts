import { LegalScreen } from '../features/legal/LegalScreen'
import { AboutYouScreen } from '../features/onboarding/AboutYouScreen'
import { AccountNotFoundScreen } from '../features/onboarding/AccountNotFoundScreen'
import { BeforeWeBeginScreen } from '../features/onboarding/BeforeWeBeginScreen'
import { ChooseAvatarScreen } from '../features/onboarding/ChooseAvatarScreen'
import { ChooseThemeScreen } from '../features/onboarding/ChooseThemeScreen'
import { LogInScreen } from '../features/onboarding/LogInScreen'
import { ProfilePasswordScreen } from '../features/onboarding/ProfilePasswordScreen'
import { ProtectAccountScreen } from '../features/onboarding/ProtectAccountScreen'
import { WelcomeScreen } from '../features/onboarding/WelcomeScreen'
import { WhosUsingOkyScreen } from '../features/onboarding/WhosUsingOkyScreen'
import { mainLayout, MainTabs } from './MainTabs'

/**
 * Every screen of the app, one entry per line. `linking` is its URL on the web.
 * A screen that needs earlier answers has no URL: opening it directly starts from Welcome.
 */
export const routes = {
  Welcome: { screen: WelcomeScreen, linking: '' },
  BeforeWeBegin: { screen: BeforeWeBeginScreen, linking: 'begin' },
  Legal: { screen: LegalScreen, linking: 'legal/:document' },
  ChooseAvatar: { screen: ChooseAvatarScreen },
  ChooseTheme: { screen: ChooseThemeScreen },
  AboutYou: { screen: AboutYouScreen },
  ProtectAccount: { screen: ProtectAccountScreen },
  WhosUsingOky: { screen: WhosUsingOkyScreen },
  ProfilePassword: { screen: ProfilePasswordScreen },
  AccountNotFound: { screen: AccountNotFoundScreen },
  LogIn: { screen: LogInScreen, linking: 'login' },
  Main: { screen: MainTabs, layout: mainLayout },
}

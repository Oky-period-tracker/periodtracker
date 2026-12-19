import {
  appTranslations,
  avatarNames,
  defaultAvatar,
  defaultLocale,
} from '../../resources/translations'
import { ReduxState } from '../reducers'

const s = (state: ReduxState) => state.app
const predictionS = (state: ReduxState) => state.prediction

export const currentLocaleSelector = (state: ReduxState) => {
  const stateLocale = s(state)?.locale
  const locales = Object.keys(appTranslations)
  if (!stateLocale || !locales.includes(stateLocale)) {
    return defaultLocale
  }
  return stateLocale
}

export const currentThemeSelector = (state: ReduxState) => s(state).theme

// Keep the saved ID for the pickers so confirming without a change never saves the fallback.
export const savedAvatarSelector = (state: ReduxState) => s(state).avatar

export const currentAvatarSelector = (state: ReduxState) => {
  const avatar = savedAvatarSelector(state)
  return avatarNames.includes(avatar) ? avatar : defaultAvatar
}

export const hasOpenedSelector = (state: ReduxState) => s(state).hasOpened

export const onboardingPendingSelector = (state: ReduxState) => s(state).onboardingPending

export const isTutorialOneActiveSelector = (state: ReduxState) => s(state).isTutorialOneActive

export const isTutorialTwoActiveSelector = (state: ReduxState) => s(state).isTutorialTwoActive

export const isCustomAvatarTutorialActiveSelector = (state: ReduxState) =>
  s(state).isCustomAvatarTutorialActive

export const isLoginPasswordActiveSelector = (state: ReduxState) => s(state).isLoginPasswordActive

export const currentAppVersion = (state: ReduxState) => s(state).appVersionName

export const currentFirebaseToken = (state: ReduxState) => s(state).firebaseToken

export const userVerifiedDates = (state: ReduxState) => s(state).verifiedDates

// Smart precition selectors
export const isFuturePredictionSelector = (state: ReduxState) => predictionS(state)
export const isFuturePredictionActiveSelector = (state: ReduxState) =>
  predictionS(state)?.futurePredictionStatus

// export const smartPredictedPeriods = (state: ReduxState) => s(state).predicted_periods

export const currentDeviceId = (state: ReduxState) => s(state)?.deviceId

export const dailyCardLastUsed = (state: ReduxState) => s(state)?.dailyCardLastUsed

export const isHapticActiveSelector = (state: ReduxState) => s(state).isHapticActive

export const isSoundActiveSelector = (state: ReduxState) => s(state).isSoundActive

export const lastPressedCardSelector = (state: ReduxState) => s(state).lastPressedCardDate

export const lastPressedEmojiSelector = (state: ReduxState) => s(state).lastPressedEmojiDate

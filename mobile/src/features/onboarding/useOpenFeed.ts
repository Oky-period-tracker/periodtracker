import { useNavigation } from '@react-navigation/native'
import { useCallback } from 'react'

import { useSession } from '../../core/accounts/SessionContext'
import type { Profile } from '../../core/accounts/types'
import { startTabs } from '../../navigation/startFrom'
import { useSignUp } from './SignUpContext'

/** Ends the onboarding: forgets the sign-up answers, and Back no longer returns to the forms */
export function useOpenFeed() {
  const navigation = useNavigation()
  const { clear } = useSignUp()
  const { open } = useSession()

  return useCallback(
    (profile: Profile) => {
      clear()
      open(profile)
      navigation.dispatch(startTabs(profile))
    },
    [clear, navigation, open],
  )
}

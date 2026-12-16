import { useNavigation } from '@react-navigation/native'
import { useCallback } from 'react'

import type { Profile } from '../../core/accounts/types'
import { startFrom } from '../../navigation/startFrom'
import { useSignUp } from './SignUpContext'

// Ends the onboarding: forgets the sign-up answers, and Back no longer returns to the forms
export function useOpenFeed() {
  const navigation = useNavigation()
  const { clear } = useSignUp()

  return useCallback(
    ({ name, theme }: Profile) => {
      clear()
      navigation.dispatch(startFrom('Feed', { name, theme }))
    },
    [clear, navigation],
  )
}

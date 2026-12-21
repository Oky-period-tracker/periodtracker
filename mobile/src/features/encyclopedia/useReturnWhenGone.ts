import { StackActions, useNavigation } from '@react-navigation/native'
import { useEffect } from 'react'

/** What is open can disappear: new articles, another language, another age */
export function useReturnWhenGone(isGone: boolean) {
  const navigation = useNavigation()

  useEffect(() => {
    if (isGone) {
      navigation.dispatch(StackActions.popToTop())
    }
  }, [isGone, navigation])
}

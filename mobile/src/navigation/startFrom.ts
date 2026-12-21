import {
  CommonActions,
  type NavigationProp,
  type ParamListBase,
  useNavigation,
} from '@react-navigation/native'
import { useCallback } from 'react'

import { useSession } from '../core/accounts/SessionContext'
import type { Profile } from '../core/accounts/types'

/**
 * Makes this screen the only one: Back cannot return to the earlier screens.
 * The rest of the state is kept, or the web browser would keep the earlier pages in its history.
 */
export const startFrom =
  (name: string, params?: object) =>
  (state: ReturnType<NavigationProp<ParamListBase>['getState']>) =>
    CommonActions.reset({ ...state, index: 0, routes: [{ name, params }] })

/** Opens the tabs for this person. The id says whose screens they are: see MainLayout. */
export const startTabs = ({ id }: Profile) => startFrom('Main', { profileId: id })

/** Closes the session, and leaves the tabs for good */
export function useLeave() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>()
  const { close } = useSession()

  return useCallback(
    (to: 'Welcome' | 'WhosUsingOky') => {
      let root = navigation
      for (let parent = root.getParent(); parent; parent = root.getParent()) {
        root = parent
      }
      close()
      root.dispatch(startFrom(to))
    },
    [close, navigation],
  )
}

import { CommonActions, type NavigationProp, type ParamListBase } from '@react-navigation/native'

// Makes this screen the only one: Back cannot return to the earlier screens.
// The rest of the state is kept, or the web browser would keep the earlier pages in its history.
export const startFrom =
  (name: string, params?: object) =>
  (state: ReturnType<NavigationProp<ParamListBase>['getState']>) =>
    CommonActions.reset({ ...state, index: 0, routes: [{ name, params }] })

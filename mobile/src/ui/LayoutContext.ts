import { createContext } from 'react'

import type { ThemeId } from '../core/accounts/types'

/** What the screens of one part of the app have in common */
export const LayoutContext = createContext<{ theme: ThemeId; hasTabBar: boolean }>({
  theme: 'hills',
  hasTabBar: false,
})

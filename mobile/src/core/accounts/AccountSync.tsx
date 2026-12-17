import { useEffect } from 'react'
import { AppState } from 'react-native'

import { useAccounts } from './AccountServiceContext'
import { useSession } from './SessionContext'

const TRY_AGAIN_AFTER = 60 * 1000

/**
 * Sends what is waiting when the app opens, when it comes back to the front, and every minute.
 * What changes meanwhile for the person who is logged in is shown at once.
 */
export function AccountSync() {
  const accounts = useAccounts()
  const { update } = useSession()

  useEffect(() => accounts.onChange(update), [accounts, update])

  useEffect(() => {
    const sync = () => void accounts.sync()
    sync()
    const timer = setInterval(sync, TRY_AGAIN_AFTER)
    const listener = AppState.addEventListener('change', (state) => state === 'active' && sync())
    return () => {
      clearInterval(timer)
      listener.remove()
    }
  }, [accounts])

  return null
}

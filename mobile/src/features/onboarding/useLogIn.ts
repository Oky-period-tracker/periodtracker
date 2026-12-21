import { useEffect, useRef, useState } from 'react'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import type { TextKey } from '../../i18n/I18nProvider'
import { useOpenFeed } from './useOpenFeed'

/**
 * Logs in and opens the Feed.
 *
 * @param wrongCredentials The text to show when the nickname or the password is wrong.
 */
export function useLogIn(wrongCredentials: TextKey) {
  const accounts = useAccounts()
  const openFeed = useOpenFeed()
  const [error, setError] = useState<TextKey>()

  // An answer that comes after leaving the screen must not open someone's Feed
  const isOpen = useRef(false)
  useEffect(() => {
    isOpen.current = true
    return () => {
      isOpen.current = false
    }
  }, [])

  const logIn = async (name: string, password: string) => {
    setError(undefined)
    try {
      const result = await accounts.logIn(name, password)
      if (!isOpen.current) {
        return
      }
      if (result.ok) {
        openFeed(result.profile)
      } else {
        setError(result.reason === 'offline' ? 'noInternet' : wrongCredentials)
      }
    } catch {
      setError('somethingWentWrong')
    }
  }

  return { logIn, error, clearError: () => setError(undefined) }
}

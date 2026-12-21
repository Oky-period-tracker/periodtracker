import { createContext, useContext } from 'react'

import type { AccountService } from './types'

const AccountServiceContext = createContext<AccountService | null>(null)

/** Gives the account service to the screens. */
export const AccountServiceProvider = AccountServiceContext.Provider

/** The account service: sign-up, log-in and changes to a profile. */
export function useAccounts(): AccountService {
  const accounts = useContext(AccountServiceContext)
  if (!accounts) {
    throw new Error('useAccounts must be used inside AccountServiceProvider')
  }
  return accounts
}

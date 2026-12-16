import { createContext, useContext } from 'react'

import type { AccountService } from './types'

const AccountServiceContext = createContext<AccountService | null>(null)

export const AccountServiceProvider = AccountServiceContext.Provider

export function useAccounts(): AccountService {
  const accounts = useContext(AccountServiceContext)
  if (!accounts) {
    throw new Error('useAccounts must be used inside AccountServiceProvider')
  }
  return accounts
}

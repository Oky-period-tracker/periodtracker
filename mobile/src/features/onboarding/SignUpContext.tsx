import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react'

import type { SignUpInput } from '../../core/accounts/types'

/** Kept in memory only, and cleared when the sign-up ends: it contains the password */
type Draft = Partial<Omit<SignUpInput, 'dateOfBirth'>> & { age?: number; passwordAgain?: string }

type SignUp = { draft: Draft; update(values: Draft): void; clear(): void }

const SignUpContext = createContext<SignUp | null>(null)

/** Keeps the answers while the person goes through the sign-up. */
export function SignUpProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>({})

  const update = useCallback(
    (values: Draft) => setDraft((previous) => ({ ...previous, ...values })),
    [],
  )
  const clear = useCallback(() => setDraft({}), [])
  const signUp = useMemo(() => ({ draft, update, clear }), [draft, update, clear])

  return <SignUpContext.Provider value={signUp}>{children}</SignUpContext.Provider>
}

/** The answers given so far, and how to change them. */
export function useSignUp(): SignUp {
  const signUp = useContext(SignUpContext)
  if (!signUp) {
    throw new Error('useSignUp must be used inside SignUpProvider')
  }
  return signUp
}

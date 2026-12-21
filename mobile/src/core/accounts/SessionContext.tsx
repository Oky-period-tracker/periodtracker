import { createContext, type ReactNode, useContext, useMemo, useState } from 'react'

import type { Profile } from './types'

type Session = {
  /** Null when nobody is logged in */
  profile: Profile | null
  open(profile: Profile): void
  /** A slow save can end after logging out: it must not open that profile again */
  update(profile: Profile): void
  close(): void
}

const SessionContext = createContext<Session | null>(null)

/** Keeps who is logged in. */
export function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)

  const session = useMemo<Session>(
    () => ({
      profile,
      open: setProfile,
      update: (saved) => setProfile((current) => (current?.id === saved.id ? saved : current)),
      close: () => setProfile(null),
    }),
    [profile],
  )
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
}

/** Who is logged in, and how to change it. Inside the tabs, useProfile() is simpler. */
export function useSession(): Session {
  const session = useContext(SessionContext)
  if (!session) {
    throw new Error('useSession must be used inside SessionProvider')
  }
  return session
}

/**
 * The person who is logged in. For the screens inside the tabs, which are only rendered then.
 *
 * @throws When nobody is logged in.
 */
export function useProfile(): Profile {
  const { profile } = useSession()
  if (!profile) {
    throw new Error('useProfile must be used when somebody is logged in')
  }
  return profile
}

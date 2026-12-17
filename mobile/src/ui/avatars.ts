import type { AvatarId } from '../core/accounts/types'

export type Avatar = {
  /** Saved online. Use the id of version 8 for the same avatar, so people keep theirs. */
  id: AvatarId
  name: string
  color: string
}

/**
 * The avatars of this country, the only place with their names. The first one is for accounts that
 * chose none.
 *
 * Neutral placeholders: the real characters are not public, so they cannot be in this repository.
 */
export const avatars: Avatar[] = [
  { id: 'ari', name: 'Ari', color: '#C2185B' },
  { id: 'nur', name: 'Nur', color: '#2E7D32' },
  { id: 'julia', name: 'Anu', color: '#4527A0' },
  { id: 'pihu', name: 'Pihu', color: '#B45309' },
  { id: 'shiko', name: 'Shiko', color: '#8F1D80' },
  { id: 'kuku', name: 'Kuku', color: '#1F4E9E' },
  { id: 'mar', name: 'Mar', color: '#674CA6' },
  { id: 'oky', name: 'Oky', color: '#00838F' },
]

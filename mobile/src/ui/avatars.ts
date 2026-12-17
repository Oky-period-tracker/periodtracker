import countryAvatars from '@oky/pack/data/avatars.json'

import type { AvatarId } from '../core/accounts/types'

export type Avatar = {
  /** Saved online. Use the id of version 8 for the same avatar, so people keep theirs. */
  id: AvatarId
  name: string
  color: string
}

/**
 * The avatars of this country, from its pack. The first one is for accounts that chose none.
 *
 * The default pack has neutral placeholders: the real characters are not public, so they cannot be
 * in this repository.
 */
export const avatars: Avatar[] = countryAvatars

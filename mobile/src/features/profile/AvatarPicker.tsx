import { useState } from 'react'

import type { AvatarId } from '../../core/accounts/types'
import { useI18n } from '../../i18n/I18nProvider'
import { Avatar, Figure } from '../../ui/Avatar'
import { avatars } from '../../ui/avatars'
import { ComingSoon } from '../../ui/ComingSoon'
import { Tile, TileGrid } from './Tile'

type Props = { value?: AvatarId; onChange(avatar: AvatarId): void }

/** The friends to choose from, for the sign-up and for "My friend". */
export function AvatarPicker({ value, onChange }: Props) {
  const { t } = useI18n()
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false)

  return (
    <>
      <TileGrid>
        {avatars.map(({ id, name }) => (
          <Tile
            key={id}
            label={name}
            selected={value === id}
            onPress={() => onChange(id)}
            width="31%"
            height={104}
          >
            <Avatar id={id} size={56} />
          </Tile>
        ))}
        <Tile
          label={t('makeYourOwn')}
          onPress={() => setIsComingSoonOpen(true)}
          width="31%"
          height={104}
        >
          <Figure size={44} />
        </Tile>
      </TileGrid>
      <ComingSoon visible={isComingSoonOpen} onClose={() => setIsComingSoonOpen(false)} />
    </>
  )
}

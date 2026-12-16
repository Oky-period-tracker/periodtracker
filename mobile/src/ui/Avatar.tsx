import Svg, { Circle, Path } from 'react-native-svg'

import type { AvatarId } from '../core/accounts/types'
import { avatars } from './avatars'
import { colors } from './theme'

/** The picture of a friend. A placeholder until the real characters are added. */
export function Avatar({ id, size }: { id: AvatarId; size: number }) {
  return <Figure color={avatars.find((avatar) => avatar.id === id)?.color} size={size} />
}

/** A simple person. Grey without a colour. */
export function Figure({ color = colors.fieldBorder, size }: { color?: string; size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={17} r={10} fill={color} />
      <Path d="M6 46c0-10 8-16 18-16s18 6 18 16z" fill={color} />
    </Svg>
  )
}

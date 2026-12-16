import Svg, { Circle, Path } from 'react-native-svg'

import { colors } from './theme'

/** Placeholder for the Oky logo */
export function OkyFace({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <Circle cx={24} cy={24} r={21} fill={colors.surface} stroke={colors.cloud} strokeWidth={4} />
      <Path d="M24 3a21 21 0 0 1 21 21" stroke={colors.points.pink} strokeWidth={4} />
      <Path d="M45 24a21 21 0 0 1-21 21" stroke={colors.points.orange} strokeWidth={4} />
      <Circle cx={17} cy={21} r={2.5} fill={colors.text} />
      <Circle cx={31} cy={21} r={2.5} fill={colors.text} />
      <Path d="M16 29c2 5 14 5 16 0" stroke={colors.text} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  )
}

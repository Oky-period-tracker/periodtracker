import Svg, { Circle, Path } from 'react-native-svg'

/** The smiling face of Oky. Its colours are those of the logo, not of the theme. */
export function OkyFace({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Path d="M59 119A59 59 0 0 1 59 1Z" fill={TURQUOISE} />
      <Path d="M59 1A59 59 0 1 1 59 119Z" fill={ORANGE} />
      <Circle cx={60} cy={60} r={46} fill={WHITE} />
      <Path
        d="M61 1A59 59 0 0 1 118.3 69C86 69 58 45 58 16C50 21 42 23 33 23A46 46 0 0 1 61 14Z"
        fill={PINK}
      />
      <Path d="M61 1V14A46 46 0 0 0 33 23C26 23 20 22 16 21A59 59 0 0 1 61 1Z" fill={NAVY} />
      <Circle cx={28.2} cy={62} r={9.8} fill={PURPLE} />
      <Circle cx={59.2} cy={62} r={9.8} fill={PURPLE} />
      <Circle cx={30} cy={56} r={4} fill={WHITE} />
      <Circle cx={61.2} cy={56} r={4} fill={WHITE} />
      <Path d="M26 80.3H62.6C61 89 53 94 44.3 94C35.6 94 27.6 89 26 80.3Z" fill={PURPLE} />
    </Svg>
  )
}

const TURQUOISE = '#28B9CB'
const ORANGE = '#F49200'
const PINK = '#E93081'
const NAVY = '#242266'
const PURPLE = '#9B2584'
const WHITE = '#FFFFFF'

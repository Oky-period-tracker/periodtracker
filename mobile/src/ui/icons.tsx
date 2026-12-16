import Svg, { Circle, Path, Rect } from 'react-native-svg'

import { colors } from './theme'

type IconProps = { size?: number; color?: string }

const CLOUD = 'M7 19h10.5a4.5 4.5 0 00.4-8.98A6.5 6.5 0 005.6 9.3 4.9 4.9 0 007 19z'

/** An icon made of one thick line. */
function LineIcon({ size = 24, color = colors.text, d }: IconProps & { d: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={d} stroke={color} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  )
}

/** Back. */
export const ArrowLeftIcon = (props: IconProps) => (
  <LineIcon {...props} d="M19 12H6M11 6L5 12l6 6" />
)
/** Something opens below. */
export const ChevronDownIcon = (props: IconProps) => <LineIcon {...props} d="M6 9l6 6 6-6" />
/** Chosen, or done. */
export const CheckIcon = (props: IconProps) => <LineIcon {...props} d="M5 12.5l4.5 4.5L19 7.5" />
/** Close, or clear. */
export const CrossIcon = (props: IconProps) => <LineIcon {...props} d="M6 6l12 12M18 6L6 18" />
/** Add. */
export const PlusIcon = (props: IconProps) => <LineIcon {...props} d="M12 5v14M5 12h14" />

/** A hand that holds a heart. */
export function HelpIcon({ size = 24, color = colors.onDark }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M12 11.6c-2.9-2-4.6-3.5-4.6-5.4a2.4 2.4 0 0 1 4.6-1 2.4 2.4 0 0 1 4.6 1c0 1.9-1.7 3.4-4.6 5.4z"
      />
      <Path
        fill={color}
        d="M1.5 15.2h3.4c1.3-1 2.8-1.6 4.4-1.6h4.4c1 0 1.7.7 1.7 1.5s-.7 1.5-1.7 1.5H10.2c-.3 0-.5.2-.5.5s.2.5.5.5h4.9c.6 0 1.1-.2 1.6-.5l3.6-2.3c.8-.5 1.8-.3 2.2.4.4.7.2 1.6-.5 2.1l-4.8 3.4c-.9.6-1.9 1-3 1H5.3l-.9.9H1.5z"
      />
    </Svg>
  )
}

/** Whether a profile is saved online, or only on this phone. */
export function CloudIcon({ size = 22, savedOnline }: { size?: number; savedOnline: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={CLOUD} fill={savedOnline ? colors.cloud : colors.cloudPending} />
      {!savedOnline && (
        <Path
          d="M12 16v-5M9.5 13l2.5-2.5 2.5 2.5"
          fill="none"
          stroke={colors.onDark}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  )
}

/** Safe: nothing was lost. */
export function LockIcon({ size = 18, color = colors.onDark }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={color} strokeWidth={2.5} />
      <Rect x={5} y={11} width={14} height={9} rx={2} fill={color} />
    </Svg>
  )
}

/** For "City or town". */
export function CityIcon() {
  return (
    <Svg width={64} height={40} viewBox="0 0 64 40" fill="none">
      {[
        [3, 16, 11, 22],
        [16, 4, 13, 34],
        [31, 11, 11, 27],
        [44, 20, 10, 18],
        [55, 25, 7, 13],
      ].map(([x, y, width, height]) => (
        <Rect
          key={x}
          x={x}
          y={y}
          width={width}
          height={height}
          stroke={colors.text}
          strokeWidth={2}
        />
      ))}
      <Path
        d="M19.5 9h2M24 9h2M19.5 15h2M24 15h2M19.5 21h2M24 21h2M19.5 27h2M24 27h2M6.5 21h4M6.5 27h4M34.5 16h4M34.5 22h4M34.5 28h4M47 25h4M47 31h4"
        stroke={colors.text}
        strokeWidth={1.6}
      />
      <Path d="M1 38h62" stroke={colors.text} strokeWidth={2} />
    </Svg>
  )
}

/** For "Village". */
export function VillageIcon() {
  return (
    <Svg width={64} height={40} viewBox="0 0 64 40" fill="none">
      <Path
        d="M2.5 16.5h17M4 16.5h14v13H4zM9.5 29.5v-6h3.5v6M27.5 17.5v12M34.5 19.5h15M36 19.5h12v10H36zM40.5 29.5v-5h3v5M56.5 20v9.5M1 29.5h62"
        stroke={colors.text}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle cx={27.5} cy={11} r={6.5} stroke={colors.text} strokeWidth={2} />
      <Circle cx={56.5} cy={15} r={5} stroke={colors.text} strokeWidth={2} />
      <Path
        d="M5 34h22M36 34h24M12 38.5h20M40 38.5h18"
        stroke={colors.text}
        strokeWidth={1.5}
        strokeLinecap="round"
      />
    </Svg>
  )
}

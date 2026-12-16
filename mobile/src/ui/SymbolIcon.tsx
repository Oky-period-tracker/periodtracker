import Svg, { Path } from 'react-native-svg'

const shapes = {
  feed: 'M6 4h12a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2zM6 14h3a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2zM15 14h3a2 2 0 0 1 2 2v2a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-2a2 2 0 0 1 2 -2z',
  book: 'M3 5a9 9 0 019 0 9 9 0 019 0v13a9 9 0 00-9 0 9 9 0 00-9 0zM12 5v13',
  diary:
    'M6 5h12a2 2 0 0 1 2 2v11a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-11a2 2 0 0 1 2 -2zM16 3v4M8 3v4M4 11h16M10.6 14.5h2.8a0.6 0.6 0 0 1 0.6 0.6v2.3a0.6 0.6 0 0 1 -0.6 0.6h-2.8a0.6 0.6 0 0 1 -0.6 -0.6v-2.3a0.6 0.6 0 0 1 0.6 -0.6zM11 14.5v-1a1 1 0 012 0v1',
  gear: 'M10.325 4.317c.426 -1.756 2.924 -1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543 -.94 3.31 .826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756 .426 1.756 2.924 0 3.35a1.724 1.724 0 0 0 -1.066 2.573c.94 1.543 -.826 3.31 -2.37 2.37a1.724 1.724 0 0 0 -2.572 1.065c-.426 1.756 -2.924 1.756 -3.35 0a1.724 1.724 0 0 0 -2.573 -1.066c-1.543 .94 -3.31 -.826 -2.37 -2.37a1.724 1.724 0 0 0 -1.065 -2.572c-1.756 -.426 -1.756 -2.924 0 -3.35a1.724 1.724 0 0 0 1.066 -2.573c-.94 -1.543 .826 -3.31 2.37 -2.37c1 .608 2.296 .07 2.572 -1.065zM9 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0z',
  people:
    'M5.5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0zM2.5 20a6.5 6.5 0 0113 0M16 4.5a3.5 3.5 0 010 7M18 14a6.5 6.5 0 013.5 6',
  smile: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM9 10h.01M15 10h.01M8.5 14.5a4 4 0 007 0',
  picture:
    'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2zM3 16l5-5 4 4 3-3 6 6M14.5 9a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0z',
  globe: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18',
  graduate: 'M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5',
  info: 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0zM12 11v6M12 7.5h.01',
  document: 'M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z',
  mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2zM3 7l9 6 9-6',
  share:
    'M15.5 5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM3.5 12a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM15.5 19a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0zM8.3 10.8l7.4-4.4M8.3 13.2l7.4 4.4',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  chevronRight: 'M9 6l6 6-6 6',
  search: 'M17.5 11a6.5 6.5 0 1 1-13 0a6.5 6.5 0 1 1 13 0M16 16l4.5 4.5',
} as const

/** The icons of SymbolIcon. */
export type SymbolName = keyof typeof shapes

type Props = { name: SymbolName; size: number; color: string; strokeWidth?: number }

/** The line icons of the tabs and the rows. */
export function SymbolIcon({ name, size, color, strokeWidth = 2.2 }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={shapes[name]}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}

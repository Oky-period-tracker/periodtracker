/** Texts must stay readable on their background: check the contrast before changing a colour. */
export const colors = {
  sand: '#F4DE9F',
  surface: '#FFFFFF',
  text: '#111111',
  textMuted: '#595959',
  primary: '#FF9800',
  onPrimary: '#222222',
  selected: '#A4D233',
  selectedSoft: '#EEF8E0',
  selectedBorder: '#4A7D17',
  onSelected: '#1F3A05',
  back: '#3F7A17',
  backText: '#2F5A16',
  help: '#B5174F',
  onDark: '#FFFFFF',
  link: '#1565A0',
  fieldBorder: '#8C8C8C',
  divider: '#E6E6E6',
  cloud: '#1A6AA0',
  cloudPending: '#9A5600',
  error: '#B3261E',
  danger: '#C62828',
  calm: '#1A6AA0',
  sectionTitle: '#7A5F14',
  tabBar: '#EFEFEF',
  /** Over a control while it is pressed */
  pressedOverlay: 'rgba(17,17,17,0.12)',
  /** Around a control reached with the keyboard */
  focusRing: '#674CA6',
  /** On the bubbles of the period tracker */
  day: '#0E4F7E',
  dayPredicted: '#8F1D80',
  period: '#D81B72',
  symbols: {
    orange: '#C46A00',
    pink: '#DB307A',
    blue: '#1F86B8',
    green: '#4A7D17',
    purple: '#6A4FAD',
    navy: '#1A6AA0',
    grey: '#6B6B6B',
    red: '#C62828',
  },
  backdrop: 'rgba(20,20,30,0.6)',
  emojis: ['#BDE3E8', '#F9A8C0', '#FFE066', '#F4C7C3'],
  points: { green: '#A4D233', blue: '#32B8DE', pink: '#DB307A', orange: '#FF9800' },
} as const

/** The names under which App.tsx loads the fonts. */
export const fonts = {
  regular: 'Roboto_400Regular',
  bold: 'Roboto_700Bold',
  header: 'Nunito_800ExtraBold',
  tab: 'Quicksand_600SemiBold',
  tabSelected: 'Quicksand_700Bold',
} as const

/** Distances, in points. */
export const space = { xs: 4, s: 8, m: 12, l: 16, xl: 24 } as const

/** Rounded corners, in points. */
export const radius = { field: 8, card: 12, bubble: 22, pill: 999 } as const

/** Smallest height of anything to press, so a thumb can reach it. */
export const MIN_TOUCH = 44
/** Keeps the content narrow enough to read on a tablet or a computer. */
export const MAX_CONTENT_WIDTH = 480

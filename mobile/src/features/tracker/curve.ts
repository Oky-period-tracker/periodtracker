import { interpolate } from 'react-native-reanimated'

/** The size of the bubble in the middle. It grows for a long text. */
export const CENTRE_SIZE = 116

/** From the middle of the centre bubble to the right side of the screen, in the design */
export const ROOM_ON_RIGHT = 214

/** Where the middle of the centre bubble is, from the top: just above the half */
export const MIDDLE = 0.49

/** How many days are drawn on each side of the one in the middle */
export const DAYS_ON_EACH_SIDE = 6

/**
 * Where the design puts the bubbles, from the middle of the centre bubble. The last ones on each
 * side are not in the design: they continue the curve out of the screen.
 */
const DAYS = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]
const X = [326, 252, 182, 120, 64, 20, 0, 30, 78, 134, 196, 262, 330]
const Y = [306, 284, 254, 214, 166, 104, 0, -92, -146, -186, -210, -226, -238]
const SIZES = [46, 50, 54, 58, 62, 66, CENTRE_SIZE, 64, 60, 56, 52, 48, 44]

/** @param offset Days after the one in the middle. Between two days while the curve moves. */
export function placeOnCurve(offset: number) {
  'worklet'
  return {
    x: interpolate(offset, DAYS, X, 'clamp'),
    y: interpolate(offset, DAYS, Y, 'clamp'),
    size: interpolate(offset, DAYS, SIZES, 'clamp'),
  }
}

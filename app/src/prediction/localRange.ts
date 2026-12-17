// app/src/prediction/localRange.ts
import { CycleRange, DEFAULT_CALENDAR_CONFIG } from './calendarMarks'

// Below this many trained cycles the generic range is shown, as on the server
export const MIN_TRAINED_CYCLES = 3

// Same clipping as the server (brief 4.6)
const CYCLE_CLIP = { min: 14, max: 90 }

// Annex A, the same table as the server's WEIGHT_BANDS: the band ends below `end` days, `weight`
// is how much the interval counts towards her mean, `bump` the extra uncertainty in days.
const ANNEX_A = [
  { end: 14, weight: 0.05, bump: 1 }, // under 14: near-zero weight
  { end: 21, weight: 0.3, bump: 0.5 }, // 14-20: low
  { end: 46, weight: 1, bump: 0 }, // 21-45: full
  { end: 61, weight: 0.5, bump: 0.5 }, // 46-60: medium
  { end: 91, weight: 0.2, bump: 1 }, // 61-90: low
  { end: Infinity, weight: 0.05, bump: 0.5 }, // over 90: near-zero
]

// The phone's own possible start range, used when there is no usable server answer.
// Same levels as the server, so both engines draw comparable ranges.
const LOCAL_RANGE = {
  baselineSd: 3, // generic spread: 28 ± 3
  baselineWeight: 3, // the baseline counts as about three cycles
  displayZ: 1.0, // ~68% displayed (90% is kept internally on the server)
  sdFloor: 1, // never imply certainty from a few identical intervals
}

export function intervalWeight(length: number) {
  const { weight, bump } = ANNEX_A.find((band) => length < band.end)!
  return { weight, bump }
}

// Annex A weights of her intervals, their total and her weighted average (null without intervals)
function weighted(intervals: number[]) {
  const bands = intervals.map(intervalWeight)
  const total = bands.reduce((a, b) => a + b.weight, 0)
  const mean = total > 0 ? intervals.reduce((a, l, i) => a + bands[i].weight * l, 0) / total : null
  return { bands, total, mean }
}

export const weightedMean = (intervals: number[]) => weighted(intervals).mean

const clip = (x: number) => Math.min(CYCLE_CLIP.max, Math.max(CYCLE_CLIP.min, x))

// "How the range must be calculated" (brief of 13 Dec), steps 5-9; the server does the same in
// config.py. capDays: widest displayed half-range; wider shows the message instead of a range.
export function localRange(
  mean: number,
  intervals: number[],
  capDays = DEFAULT_CALENDAR_CONFIG.capDays,
): { cycle: CycleRange; irregular?: undefined } | { cycle: null; irregular: true } {
  const n = intervals.length
  const { bands, total, mean: ownMean } = weighted(intervals)
  // Her own spread, as a weighted sample standard deviation. It needs at least two intervals;
  // until then the spread is the baseline's.
  const dof = total - bands.reduce((a, b) => a + b.weight ** 2, 0) / (total || 1)
  const ownWeight = n >= 2 && dof > 0 ? total : 0
  const ownSpread = ownWeight
    ? Math.sqrt(intervals.reduce((a, l, i) => a + bands[i].weight * (l - ownMean!) ** 2, 0) / dof)
    : 0
  const bump = bands.reduce((a, b) => a + b.bump ** 2, 0)
  const { baselineSd, baselineWeight, displayZ, sdFloor } = LOCAL_RANGE
  const blended =
    (baselineWeight * baselineSd + ownWeight * ownSpread) / (baselineWeight + ownWeight)
  // Rounded to whole days before the cap: 3.4 is drawn as ± 3, 3.5 shows the message
  const halfWidth = Math.round(displayZ * Math.max(Math.sqrt(blended ** 2 + bump), sdFloor))

  if (halfWidth > capDays && n >= MIN_TRAINED_CYCLES) {
    return { cycle: null, irregular: true }
  }
  const half = Math.min(halfWidth, capDays)
  // The range is drawn around the clipped mean, so it never shrinks to a single day
  const centre = Math.round(clip(mean))
  return { cycle: { mean: centre, lower: clip(centre - half), upper: clip(centre + half) } }
}

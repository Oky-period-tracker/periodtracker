import { type Day, toDay, toIndex } from './days'
import type { PeriodHistory } from './history'

/** What a day is. A day without anything to say has no mark. */
export type DayMark = 'recorded' | 'predicted' | 'likely'

/** When the next period could start, or why it is not said. */
export type NextPeriod =
  | { kind: 'shown'; likely: Day; from: Day; to: Day }
  /** `paused`: the cycles change too much to predict */
  | { kind: 'unknown' | 'paused' | 'off' }

export type Prediction = {
  /** By number of the day: see toIndex() */
  days: Map<number, DayMark>
  next: NextPeriod
}

/** How far after today periods are predicted, in days */
export const DAYS_AHEAD = 365

/** Days without a mark between two marked days of the same period: 1 and 5 October are one */
const MAX_GAP = 3
const DEFAULT_PERIOD = 5
/** The most days shown before and after the likely start. Beyond, the prediction is paused. */
const MAX_RANGE = 3
/** With fewer cycles, a wide range only means that too little is known */
const MIN_CYCLES_TO_PAUSE = 3
const CYCLE = { min: 14, max: 90 }

/**
 * How much a cycle counts, by its length, and the days of doubt that it adds. From Annex A of the
 * prediction brief v1.1, as on the server.
 */
const WEIGHTS = [
  { below: 14, weight: 0.05, doubt: 1 },
  { below: 21, weight: 0.3, doubt: 0.5 },
  { below: 46, weight: 1, doubt: 0 },
  { below: 61, weight: 0.5, doubt: 0.5 },
  { below: 91, weight: 0.2, doubt: 1 },
  { below: Infinity, weight: 0.05, doubt: 0.5 },
]

/** What is assumed of anybody: 3 days more or less, counting as much as 3 cycles */
const ANYBODY = { deviation: 3, weight: 3 }

/** The marks of all days, and the next period. Follows the prediction brief v1.1. */
export function predict(history: PeriodHistory, today: Day): Prediction {
  const recorded = history.periodDays.map(toIndex)
  const denied = new Set(history.otherDays.map(toIndex))
  const days = new Map<number, DayMark>(recorded.map((day) => [day, 'recorded']))
  const mark = (day: number, value: DayMark) => {
    if (!denied.has(day) && days.get(day) !== 'recorded') {
      days.set(day, value)
    }
  }

  const last = latestPeriod(recorded)
  if (last) {
    const length = Math.round(history.averagePeriod ?? DEFAULT_PERIOD)
    for (let day = last.start; day <= Math.max(last.start + length - 1, last.end); day++) {
      mark(day, 'predicted')
    }
  }

  if (history.isPredictionOff) {
    return { days, next: { kind: 'off' } }
  }
  const start = last?.start ?? (history.lastStart ? toIndex(history.lastStart) : undefined)
  if (start === undefined || !history.averageCycle) {
    return { days, next: { kind: 'unknown' } }
  }
  const range = cycleRange(history.averageCycle, history.cycles)
  if (!range) {
    return { days, next: { kind: 'paused' } }
  }

  const { average, shortest, longest } = range
  const now = toIndex(today)
  // A period that never came is not announced for ever
  const cyclesOver = Math.max(0, Math.ceil((now - start - longest) / average))
  const current = start + cyclesOver * average
  for (let from = current; from + shortest <= now + DAYS_AHEAD; from += average) {
    for (let length = shortest; length <= longest; length++) {
      mark(from + length, length === average ? 'likely' : 'predicted')
    }
  }
  return {
    days,
    next: {
      kind: 'shown',
      likely: toDay(current + average),
      from: toDay(current + shortest),
      to: toDay(current + longest),
    },
  }
}

/** @param days Oldest first. */
function latestPeriod(days: number[]) {
  const end = days.at(-1)
  if (end === undefined) {
    return undefined
  }
  let start = end
  for (const day of [...days].reverse()) {
    if (start - day - 1 > MAX_GAP) {
      break
    }
    start = day
  }
  return { start, end }
}

/** The likely length of the next cycle, and how far it can differ. Undefined when it is too far. */
function cycleRange(average: number, cycles: number[]) {
  const counted = cycles.map((length) => ({
    length,
    ...WEIGHTS.find(({ below }) => length < below)!,
  }))
  const sum = (value: (cycle: (typeof counted)[number]) => number) =>
    counted.reduce((total, cycle) => total + value(cycle), 0)

  const total = sum(({ weight }) => weight)
  const own = sum(({ weight, length }) => weight * length) / (total || 1)
  // The weighted form of "number of cycles minus one"
  const freedom = total - sum(({ weight }) => weight ** 2) / (total || 1)
  const hasOwn = counted.length >= 2 && freedom > 0
  const ownWeight = hasOwn ? total : 0
  const ownVariance = hasOwn
    ? sum(({ weight, length }) => weight * (length - own) ** 2) / freedom
    : 0

  const variance =
    (ownWeight * ownVariance + ANYBODY.weight * ANYBODY.deviation ** 2) /
      (ownWeight + ANYBODY.weight) +
    sum(({ doubt }) => doubt ** 2)
  // At least a day: a few equal cycles are not a certainty
  const difference = Math.max(Math.sqrt(variance), 1)
  if (difference > MAX_RANGE && cycles.length >= MIN_CYCLES_TO_PAUSE) {
    return undefined
  }

  const clip = (length: number) => Math.min(CYCLE.max, Math.max(CYCLE.min, length))
  const centre = clip(average)
  const half = Math.min(difference, MAX_RANGE)
  return {
    average: Math.round(centre),
    shortest: Math.round(clip(centre - half)),
    longest: Math.round(clip(centre + half)),
  }
}

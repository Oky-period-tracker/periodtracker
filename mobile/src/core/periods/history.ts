import { type Day, localDay, toDay, toIndex } from './days'

/** What is known of somebody's periods. */
export type PeriodHistory = {
  /** The days marked as period days, oldest first */
  periodDays: Day[]
  /** The days marked as not period days, oldest first */
  otherDays: Day[]
  /** The start of the latest period, for somebody who gave it without marking days */
  lastStart?: Day
  /** In days. It can have decimals. */
  averageCycle?: number
  averagePeriod?: number
  /** The length of the latest complete cycles, in days */
  cycles: number[]
  /** Switched off by the person */
  isPredictionOff: boolean
}

export const NO_HISTORY: PeriodHistory = {
  periodDays: [],
  otherDays: [],
  cycles: [],
  isPredictionOff: false,
}

/** Older cycles say little about the next one */
const MAX_CYCLES = 6

/**
 * Reads the history from the block that version 8 saves online. Damaged values are left out.
 *
 * @returns Undefined when the block has no history.
 */
export function readHistory(appState: unknown): PeriodHistory | undefined {
  const { verifiedDates, prediction } = asObject(appState)
  if (!verifiedDates && !prediction) {
    return undefined
  }
  const answers = Object.entries(asObject(verifiedDates))
  const daysAnswered = (answer: boolean) =>
    answers
      .filter(([, value]) => asObject(value).periodDay === answer)
      .flatMap(([key]) => readDay(key) ?? [])
      .sort()

  const { isActive, currentCycle, smartPrediction, history, futurePredictionStatus } =
    asObject(prediction)
  const current = asObject(currentCycle)
  const averages = asObject(smartPrediction)
  const lastStart = new Date(String(current.startDate))
  const averageCycle = asLength(averages.smaCycleLength) ?? asLength(current.cycleLength)
  const averagePeriod = asLength(averages.smaPeriodLength)

  return {
    periodDays: daysAnswered(true),
    otherDays: daysAnswered(false),
    // Without any period yet, version 8 saves the current day as the start
    ...(isActive !== false && !isNaN(lastStart.getTime()) && { lastStart: localDay(lastStart) }),
    ...(averageCycle && { averageCycle }),
    ...(averagePeriod && { averagePeriod }),
    cycles: (Array.isArray(history) ? history : [])
      .flatMap((cycle) => asLength(asObject(cycle).cycleLength) ?? [])
      .slice(0, MAX_CYCLES),
    isPredictionOff: futurePredictionStatus === false,
  }
}

const asObject = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {}

const asLength = (value: unknown) =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : undefined

/** From YYYYMMDD. Undefined for a day that does not exist, such as 30 February. */
function readDay(key: string): Day | undefined {
  const day = key.replace(/^(\d{4})(\d{2})(\d{2})$/, '$1-$2-$3')
  const index = toIndex(day)
  return !isNaN(index) && toDay(index) === day ? day : undefined
}

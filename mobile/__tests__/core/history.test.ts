import { localDay } from '../../src/core/periods/days'
import { readHistory } from '../../src/core/periods/history'

const start = new Date(2026, 9, 3)

const version8 = () => ({
  app: { avatar: 'ari' },
  verifiedDates: {
    '20261004': { periodDay: true },
    '20261003': { periodDay: true, utcDateTime: 'ignored' },
    '20261005': { periodDay: false },
    '20261006': { periodDay: null },
  },
  prediction: {
    isActive: true,
    currentCycle: { startDate: start.toISOString(), periodLength: 4, cycleLength: 30 },
    smartPrediction: { smaCycleLength: 28.4, smaPeriodLength: 5 },
    history: [{ cycleLength: 28 }, { cycleLength: 27 }],
    futurePredictionStatus: true,
  },
})

test('reads the days and the cycles that version 8 saved', () => {
  expect(readHistory(version8())).toEqual({
    periodDays: ['2026-10-03', '2026-10-04'],
    otherDays: ['2026-10-05'],
    lastStart: '2026-10-03',
    averageCycle: 28.4,
    averagePeriod: 5,
    cycles: [28, 27],
    isPredictionOff: false,
  })
})

test('a start that version 8 made up is not a start', () => {
  const saved = version8()
  saved.prediction.isActive = false
  expect(readHistory(saved)?.lastStart).toBeUndefined()
})

test('predictions switched off in version 8 stay off', () => {
  const saved = version8()
  saved.prediction.futurePredictionStatus = false
  expect(readHistory(saved)?.isPredictionOff).toBe(true)
})

test.each([undefined, null, 'text', 3, [], {}, { app: { avatar: 'ari' } }])(
  'nothing to read in %j',
  (saved) => expect(readHistory(saved)).toBeUndefined(),
)

test('damaged values are left out, and the rest is kept', () => {
  expect(
    readHistory({
      verifiedDates: {
        '20261003': { periodDay: true },
        '20261340': { periodDay: true },
        '20260230': { periodDay: true },
        hello: { periodDay: true },
        '20261004': null,
      },
      prediction: {
        currentCycle: { startDate: 'not a date', cycleLength: null },
        smartPrediction: 'broken',
        history: [null, { cycleLength: 'long' }, { cycleLength: -3 }, { cycleLength: 29 }],
      },
    }),
  ).toEqual({ periodDays: ['2026-10-03'], otherDays: [], cycles: [29], isPredictionOff: false })
})

test('the day is the one of the phone, also just after midnight', () => {
  expect(localDay(new Date(2026, 9, 6, 0, 1))).toBe('2026-10-06')
  expect(localDay(new Date(2026, 9, 6, 23, 59))).toBe('2026-10-06')
})

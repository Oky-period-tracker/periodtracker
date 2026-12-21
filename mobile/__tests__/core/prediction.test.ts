import { toDay, toIndex } from '../../src/core/periods/days'
import { NO_HISTORY, type PeriodHistory } from '../../src/core/periods/history'
import { predict } from '../../src/core/periods/prediction'

const history = (changes: Partial<PeriodHistory> = {}): PeriodHistory => ({
  ...NO_HISTORY,
  periodDays: ['2026-10-03'],
  averageCycle: 28,
  averagePeriod: 5,
  ...changes,
})

const read = (changes?: Partial<PeriodHistory>, today = '2026-10-06') => {
  const { days, next } = predict(history(changes), today)
  return { next, on: (day: string) => days.get(toIndex(day)) }
}

test('days are counted over a leap day and the end of a year', () => {
  expect(toIndex('2028-03-01') - toIndex('2028-02-28')).toBe(2)
  expect(toDay(toIndex('2026-12-31') + 1)).toBe('2027-01-01')
})

test('the next period of the design: 31 October, from 28 October to 3 November', () => {
  const { next, on } = read()
  expect(next).toEqual({
    kind: 'shown',
    likely: '2026-10-31',
    from: '2026-10-28',
    to: '2026-11-03',
  })
  expect(on('2026-10-03')).toBe('recorded')
  expect(on('2026-10-04')).toBe('predicted')
  expect(on('2026-10-08')).toBeUndefined()
  expect(on('2026-10-27')).toBeUndefined()
  expect(on('2026-10-28')).toBe('predicted')
  expect(on('2026-10-31')).toBe('likely')
  expect(on('2026-11-03')).toBe('predicted')
  expect(on('2026-11-04')).toBeUndefined()
  expect(on('2026-11-28')).toBe('likely')
})

test('three days without a mark stay inside one period, four start another', () => {
  const start = (day: string) =>
    read({ periodDays: ['2026-10-01', day], averagePeriod: 1 }, '2026-10-12').next
  expect(start('2026-10-05')).toMatchObject({ likely: '2026-10-29' })
  expect(start('2026-10-06')).toMatchObject({ likely: '2026-11-03' })
})

test('a day answered "No" is not predicted', () => {
  expect(read({ otherDays: ['2026-10-04'] }).on('2026-10-04')).toBeUndefined()
})

test('a late period stays until its range is over, then the next cycle is shown', () => {
  expect(read({}, '2026-11-03').next).toMatchObject({ likely: '2026-10-31' })
  expect(read({}, '2026-11-04').next).toMatchObject({ likely: '2026-11-28' })
})

test('without a marked day, the last start of version 8 is used', () => {
  const { next, on } = read({ periodDays: [], lastStart: '2026-10-03' })
  expect(next).toMatchObject({ likely: '2026-10-31' })
  expect(on('2026-10-03')).toBeUndefined()
})

test('nothing is predicted without a start or an average', () => {
  expect(predict(NO_HISTORY, '2026-10-06')).toEqual({ days: new Map(), next: { kind: 'unknown' } })
  expect(read({ averageCycle: undefined }).next).toEqual({ kind: 'unknown' })
})

test('cycles that change too much pause the prediction, and the marked days stay', () => {
  const { next, on } = read({ cycles: [22, 40, 25, 44] })
  expect(next).toEqual({ kind: 'paused' })
  expect(on('2026-10-03')).toBe('recorded')
  expect(on('2026-10-31')).toBeUndefined()
})

test('regular cycles make the range smaller', () => {
  expect(read({ cycles: [28, 28, 28, 28, 28, 28] }).next).toMatchObject({
    from: '2026-10-29',
    to: '2026-11-02',
  })
})

test('nothing is predicted when predictions are off', () => {
  const { next, on } = read({ isPredictionOff: true })
  expect(next).toEqual({ kind: 'off' })
  expect(on('2026-10-31')).toBeUndefined()
})

import moment from 'moment'
import { buildCalendarMarks } from '../../../src/prediction/calendarMarks'
import {
  getUpcomingReminderDates,
  isReminderDay,
} from '../../../src/services/notificationScheduler'

// Her period started on 1 Mar; 28 ± 2 days, so the calendar's most likely starts are 29 Mar, 26 Apr...
const marks = (overrides = {}) =>
  buildCalendarMarks({
    confirmedDays: ['2026-03-01'],
    deniedDays: [],
    averagePeriodLength: null,
    fallbackAnchor: null,
    cycle: { mean: 28, lower: 26, upper: 30 },
    irregular: false,
    today: '2026-03-10',
    ...overrides,
  })

const format = (dates: moment.Moment[]) => dates.map((date) => date.format('YYYY-MM-DD HH:mm'))

describe('getUpcomingReminderDates', () => {
  it('reminds at 08:00 before each most likely start day the calendar shows', () => {
    const likely = Object.keys(marks().days).filter((iso) => marks().days[iso].includes('likelyStart'))
    expect(likely.slice(0, 2)).toEqual(['2026-03-29', '2026-04-26'])
    expect(format(getUpcomingReminderDates(marks(), 'threeDays', 2, moment('2026-03-10T12:00:00')))).toEqual([
      '2026-03-26 08:00',
      '2026-04-23 08:00',
    ])
  })

  it('includes a reminder later today but not one already sent this morning', () => {
    expect(format(getUpcomingReminderDates(marks(), 'oneDay', 1, moment('2026-03-28T07:59:00')))).toEqual([
      '2026-03-28 08:00',
    ])
    expect(format(getUpcomingReminderDates(marks(), 'oneDay', 1, moment('2026-03-28T08:00:00')))).toEqual([
      '2026-04-25 08:00',
    ])
  })

  it('stops at the calendar horizon of about a year', () => {
    const dates = getUpcomingReminderDates(marks(), 'oneDay', 100, moment('2026-03-10T12:00:00'))
    expect(dates.length).toBeGreaterThan(0)
    expect(dates.length).toBeLessThanOrEqual(14)
  })

  it('schedules nothing while the calendar shows no prediction', () => {
    const now = moment('2026-03-10T12:00:00')
    expect(getUpcomingReminderDates(marks({ irregular: true }), 'oneDay', 12, now)).toEqual([])
    // Range wider than ± 3 days: paused
    expect(getUpcomingReminderDates(marks({ cycle: { mean: 28, lower: 23, upper: 33 } }), 'oneDay', 12, now)).toEqual([])
    // Predictions switched off, or nothing to predict from yet
    expect(getUpcomingReminderDates(marks({ cycle: null }), 'oneDay', 12, now)).toEqual([])
    expect(getUpcomingReminderDates(null, 'oneDay', 12, now)).toEqual([])
  })
})

describe('isReminderDay', () => {
  it('is true for the whole reminder day, also after 08:00', () => {
    expect(isReminderDay(marks(), 'threeDays', moment('2026-03-26T21:00:00'))).toBe(true)
  })

  it('is false on other days', () => {
    expect(isReminderDay(marks(), 'threeDays', moment('2026-03-25T09:00:00'))).toBe(false)
    expect(isReminderDay(marks(), 'fiveDays', moment('2026-03-26T09:00:00'))).toBe(false)
  })
})

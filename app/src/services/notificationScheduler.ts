import moment, { Moment } from 'moment'
import type { CalendarMarks } from '../prediction/calendarMarks'

export type ReminderFrequency = 'fiveDays' | 'threeDays' | 'oneDay'

const REMINDER_DAYS_OFFSET: Record<ReminderFrequency, number> = {
  fiveDays: 5,
  threeDays: 3,
  oneDay: 1,
}

const REMINDER_HOUR = 8

// Reminders are scheduled this many cycles ahead, so they keep firing for about a year even if
// the app is never reopened. Every app open schedules them again from the latest prediction.
export const REMINDER_CYCLES_AHEAD = 12

// 08:00 reminder dates before each most likely start day the calendar shows, skipping any already
// past `now`. None while the calendar shows no prediction (paused, none yet, or switched off).
// The most likely start days drawn on the calendar, oldest first; none when predictions are not shown
export const likelyStartDays = (marks: CalendarMarks | null | undefined): string[] =>
  marks?.status.kind === 'shown'
    ? Object.keys(marks.days)
        .filter((iso) => marks.days[iso].includes('likelyStart'))
        .sort()
    : []

export const getUpcomingReminderDates = (
  marks: CalendarMarks | null | undefined,
  frequency: ReminderFrequency,
  count: number,
  now: Moment = moment(),
): Moment[] => {
  return likelyStartDays(marks)
    .map((iso) => moment(iso).subtract(REMINDER_DAYS_OFFSET[frequency], 'days').hour(REMINDER_HOUR))
    .filter((reminder) => reminder.isAfter(now))
    .slice(0, count)
}

export const isReminderDay = (
  marks: CalendarMarks | null | undefined,
  frequency: ReminderFrequency,
  today: Moment = moment(),
): boolean => {
  const [nextReminder] = getUpcomingReminderDates(marks, frequency, 1, today.clone().startOf('day'))
  return !!nextReminder && nextReminder.isSame(today, 'day')
}

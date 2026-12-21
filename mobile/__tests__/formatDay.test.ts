import { dayParts, fullDay, shortWeekday } from '../src/i18n/formatDay'

test('dates are written as in the design, in each language', () => {
  expect(shortWeekday('2026-10-31', 'en')).toBe('Sat 31\u00a0Oct')
  expect(fullDay('2026-10-06', 'en')).toBe('Tuesday 6 October')
  expect(dayParts('2026-10-06', 'fr')).toEqual({ number: '6', month: 'oct.' })
  expect(fullDay('2026-10-06', 'fr')).toBe('mardi 6 octobre')
})

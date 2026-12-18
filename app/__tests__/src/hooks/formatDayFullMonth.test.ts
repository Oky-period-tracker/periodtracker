import { renderHook } from '@testing-library/react-hooks'
import { useFormatDate } from '../../../src/hooks/useFormatDate'
import { useSelector } from '../../../src/redux/useSelector'

jest.mock('../../../src/redux/useSelector', () => ({ useSelector: jest.fn() }))

// The dates in the calendar messages, with the real month names of each language
it.each([
  ['en', '5 January'],
  ['fr', '5 janvier'],
  ['ru', '5 января'],
  ['es', '5 de enero'],
  ['pt', '5 de janeiro'],
])('%s: the day with its month reads as in a sentence', (locale, expected) => {
  ;(useSelector as jest.Mock).mockReturnValue(locale)
  const { result } = renderHook(() => useFormatDate())
  expect(result.current.formatDayFullMonth('2027-01-05')).toBe(expected)
})

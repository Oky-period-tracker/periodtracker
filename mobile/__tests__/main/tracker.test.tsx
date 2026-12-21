import { act, fireEvent, screen, waitFor } from '@testing-library/react-native'
import { AppState } from 'react-native'

import type { AccountService } from '../../src/core/accounts/types'
import { NO_HISTORY, type PeriodHistory } from '../../src/core/periods/history'
import { placeOnCurve } from '../../src/features/tracker/curve'
import { heading, renderAsAri, tab } from '../helpers/renderApp'

const notTheDate = [
  'hrtime',
  'nextTick',
  'performance',
  'queueMicrotask',
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'requestIdleCallback',
  'cancelIdleCallback',
  'setImmediate',
  'clearImmediate',
  'setInterval',
  'clearInterval',
  'setTimeout',
  'clearTimeout',
] as const

// The day of the design. Only the date is fake, so the presses still work.
beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 9, 6, 12), doNotFake: [...notTheDate] })
})
afterEach(() => {
  jest.useRealTimers()
  jest.restoreAllMocks()
})

const october: PeriodHistory = {
  ...NO_HISTORY,
  periodDays: ['2026-10-03'],
  averageCycle: 28,
  averagePeriod: 2,
}

const openTracker = async (
  getPeriodHistory: AccountService['getPeriodHistory'] = async () => october,
  prepare: (accounts: AccountService) => void = () => {},
) => {
  const accounts = await renderAsAri({
    prepare: (service) => {
      service.getPeriodHistory = getPeriodHistory
      prepare(service)
    },
  })
  await tab('My space')
  await heading('My space')
  return accounts
}

const curve = () => screen.getByRole('adjustable', { name: 'Days' })
const day = () => curve().props['aria-valuetext']
const move = (actionName: 'increment' | 'decrement') =>
  fireEvent(curve(), 'accessibilityAction', { nativeEvent: { actionName } })

test('opens on today, with the next period', async () => {
  await openTracker()
  expect(day()).toBe('Tuesday 6 October, Today')
  expect(screen.getByText('Hi Ari! Swipe to see other days.')).toBeTruthy()
  expect(await screen.findByText('Sat 31 Oct')).toBeTruthy()
  expect(screen.getByText(/Most likely. Could start 28.Oct.–.3.Nov/)).toBeTruthy()
})

test('a screen reader moves by day and hears what each day is', async () => {
  await openTracker()
  await screen.findByText('Sat 31 Oct')
  await move('decrement')
  expect(day()).toBe('Monday 5 October')
  await move('decrement')
  expect(day()).toBe('Sunday 4 October, Predicted period')
  await move('decrement')
  expect(day()).toBe('Saturday 3 October, Period')
  await move('increment')
  expect(day()).toBe('Sunday 4 October, Predicted period')
})

test.each([
  ['unknown', NO_HISTORY, 'Not enough information yet.'],
  ['off', { ...october, isPredictionOff: true }, 'Predictions are off.'],
  [
    'paused',
    { ...october, cycles: [22, 40, 25, 44] },
    'Paused, because your cycles change a lot. This is normal.',
  ],
])('says why there is no date: %s', async (_, periods, text) => {
  await openTracker(async () => periods)
  expect(await screen.findByText(text)).toBeTruthy()
})

test('still opens when the periods cannot be read', async () => {
  await openTracker(async () => {
    throw new Error('locked')
  })
  expect(await screen.findByText('Not enough information yet.')).toBeTruthy()
  expect(day()).toBe('Tuesday 6 October, Today')
})

test('periods that arrive while the screen is open are shown', async () => {
  let periods = NO_HISTORY
  let tell: Parameters<AccountService['onChange']>[0] = () => {}
  const accounts = await openTracker(
    async () => periods,
    (service) => {
      service.onChange = (listener) => {
        tell = listener
        return () => {}
      }
    },
  )
  await screen.findByText('Not enough information yet.')
  periods = october
  const [ari] = await accounts.listProfiles()
  await act(async () => tell({ ...ari }))
  expect(await screen.findByText('Sat 31 Oct')).toBeTruthy()
})

test('today changes when the app comes back the next day', async () => {
  const listeners: ((state: 'active') => void)[] = []
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => {
    listeners.push(listener as never)
    return { remove: () => {} } as never
  })
  await openTracker()
  jest.setSystemTime(new Date(2026, 9, 7, 8))
  await act(async () => listeners.forEach((listener) => listener('active')))
  await waitFor(() => expect(day()).toBe('Wednesday 7 October, Today'))
})

test('the bubbles follow the design', () => {
  expect(placeOnCurve(0)).toEqual({ x: 0, y: 0, size: 116 })
  expect(placeOnCurve(1)).toEqual({ x: 30, y: -92, size: 64 })
  expect(placeOnCurve(-1)).toEqual({ x: 20, y: 104, size: 66 })
  expect(placeOnCurve(0.5)).toEqual({ x: 15, y: -46, size: 90 })
})

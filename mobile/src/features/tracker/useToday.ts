import { useEffect, useState } from 'react'
import { AppState } from 'react-native'

import { localDay } from '../../core/periods/days'

const MINUTE = 60 * 1000

/** The current day. It changes at midnight, also when the app stays open. */
export function useToday() {
  const [today, setToday] = useState(() => localDay(new Date()))

  useEffect(() => {
    const check = () => setToday(localDay(new Date()))
    const timer = setInterval(check, MINUTE)
    const listener = AppState.addEventListener('change', (state) => state === 'active' && check())
    return () => {
      clearInterval(timer)
      listener.remove()
    }
  }, [])

  return today
}

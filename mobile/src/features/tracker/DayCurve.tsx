import { type ReactNode, useState } from 'react'
import { type AccessibilityActionEvent, StyleSheet, useWindowDimensions, View } from 'react-native'
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler'
import { useAnimatedReaction, useSharedValue, withTiming } from 'react-native-reanimated'
import { scheduleOnRN } from 'react-native-worklets'

import { type Day, toDay, toIndex } from '../../core/periods/days'
import { type DayMark, DAYS_AHEAD } from '../../core/periods/prediction'
import { fullDay } from '../../i18n/formatDay'
import { useI18n } from '../../i18n/I18nProvider'
import { MAX_CONTENT_WIDTH } from '../../ui/theme'
import { DAYS_ON_EACH_SIDE, MIDDLE, ROOM_ON_RIGHT } from './curve'
import { DayBubble } from './DayBubble'

/** How far a finger moves for one day, in points: about the distance between two bubbles */
const DAY_LENGTH = 80
/** A fast swipe continues for this long, in seconds */
const GLIDE = 0.15
/** Before the first day with a mark, there is at least this much to look at */
const DAYS_BEFORE = 365

const markTexts = {
  recorded: 'dayRecorded',
  predicted: 'dayPredicted',
  likely: 'dayLikely',
} as const

type Props = {
  today: Day
  marks: Map<number, DayMark>
  /** Shown on the right of the centre bubble */
  children?: ReactNode
}

/** The days on a curve, the later ones at the top. It starts on today, and a swipe moves it. */
export function DayCurve({ today, marks, children }: Props) {
  const { t, language } = useI18n()
  const now = toIndex(today)
  const [centre, setCentre] = useState(now)
  const position = useSharedValue(now)
  const start = useSharedValue(now)
  // Until it is measured, nothing is cut
  const height = useSharedValue(Infinity)
  // On a wide screen, the curve continues beside the column of the content
  const beside = Math.max(0, (useWindowDimensions().width - MAX_CONTENT_WIDTH) / 2)
  const isHorizontal = useSharedValue(false)

  const first = Math.min(now - DAYS_BEFORE, ...marks.keys())
  const last = now + DAYS_AHEAD
  const keepInside = (day: number) => {
    'worklet'
    return Math.min(last, Math.max(first, day))
  }

  useAnimatedReaction(
    () => Math.round(position.get()),
    (day, previous) => {
      if (previous !== null && day !== previous) {
        scheduleOnRN(setCentre, day)
      }
    },
  )

  const pan = usePanGesture({
    minDistance: 8,
    onActivate: ({ translationX, translationY }) => {
      'worklet'
      start.set(position.get())
      isHorizontal.set(Math.abs(translationX) > Math.abs(translationY))
    },
    onUpdate: ({ translationX, translationY }) => {
      'worklet'
      // Later days come from the top and from the right
      const distance = isHorizontal.get() ? -translationX : translationY
      position.set(keepInside(start.get() + distance / DAY_LENGTH))
    },
    onDeactivate: ({ velocityX, velocityY }) => {
      'worklet'
      const velocity = isHorizontal.get() ? -velocityX : velocityY
      const target = Math.round(position.get() + (velocity * GLIDE) / DAY_LENGTH)
      position.set(withTiming(keepInside(target)))
    },
  })

  const onAccessibilityAction = ({ nativeEvent }: AccessibilityActionEvent) => {
    const day = keepInside(centre + (nativeEvent.actionName === 'increment' ? 1 : -1))
    setCentre(day)
    position.set(withTiming(day))
  }

  const mark = marks.get(centre)
  const spoken = [
    fullDay(toDay(centre), language),
    ...(centre === now ? [t('today')] : []),
    ...(mark ? [t(markTexts[mark])] : []),
  ].join(', ')

  const days = Array.from(
    { length: 2 * DAYS_ON_EACH_SIDE + 1 },
    (_, index) => centre - DAYS_ON_EACH_SIDE + index,
  )

  return (
    <View style={styles.area}>
      <GestureDetector gesture={pan}>
        <View
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={t('days')}
          aria-valuetext={spoken}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
          onAccessibilityAction={onAccessibilityAction}
          onLayout={({ nativeEvent }) => height.set(nativeEvent.layout.height)}
          style={[styles.curve, { right: -beside }]}
        >
          <View style={[styles.middle, { right: ROOM_ON_RIGHT + beside }]}>
            {days.map((day) => (
              <DayBubble
                key={day}
                index={day}
                mark={marks.get(day)}
                isToday={day === now}
                position={position}
                height={height}
              />
            ))}
          </View>
        </View>
      </GestureDetector>
      <View style={styles.beside}>{children}</View>
    </View>
  )
}

const top = `${MIDDLE * 100}%` as const

const styles = StyleSheet.create({
  // Enough for the centre bubble, the card, and a day on each side
  area: { flex: 1, minHeight: 280 },
  curve: { ...StyleSheet.absoluteFill, overflow: 'hidden' },
  middle: { position: 'absolute', top, width: 0, height: 0 },
  // A line without height, so its content is centred on the middle whatever its size
  beside: {
    position: 'absolute',
    top,
    right: 10,
    height: 0,
    justifyContent: 'center',
    pointerEvents: 'box-none',
  },
})

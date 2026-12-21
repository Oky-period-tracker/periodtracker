import { Image } from 'expo-image'
import { memo } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import Animated, {
  interpolate,
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated'

import { toDay } from '../../core/periods/days'
import type { DayMark } from '../../core/periods/prediction'
import { dayParts, shortDay } from '../../i18n/formatDay'
import { useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { DropIcon } from '../../ui/icons'
import { colors, fonts, radius } from '../../ui/theme'
import { CENTRE_SIZE, MIDDLE, placeOnCurve } from './curve'

/** Made from the layers of the Figma design, because phones cannot draw its blurs */
const pictures = {
  regular: require('../../../assets/bubbles/regular.webp'),
  today: require('../../../assets/bubbles/today.webp'),
  recorded: require('../../../assets/bubbles/recorded.webp'),
  predicted: require('../../../assets/bubbles/predicted.webp'),
  likely: require('../../../assets/bubbles/likely.webp'),
} as const

const textColors = {
  regular: colors.day,
  today: colors.day,
  recorded: colors.onDark,
  predicted: colors.dayPredicted,
  likely: colors.dayPredicted,
} as const

/** The pictures have a bubble of the centre size, with room around it for the shadow */
const PICTURE_SIZE = 148
/** Around the text of the centre bubble, on both sides together */
const TEXT_MARGIN = 34
/** Above this, the bubble touches the card */
const MAX_CENTRE_SIZE = 128
/** A bubble has no room for a larger text. The screen reader says the full date. */
const MAX_FONT_SCALE = 1.1

/** How far a bubble can leave the curve before it is invisible, in points */
const FADE = 20

/** Between a bubble and the nearest end of the curve. Below 0, a part is cut. */
function roomLeft({ y, size }: { y: number; size: number }, height: number) {
  'worklet'
  return Math.min(height * MIDDLE + y, height * (1 - MIDDLE) - y) - size / 2
}

type Props = {
  /** See toIndex() */
  index: number
  mark?: DayMark
  isToday: boolean
  /** The day in the middle of the curve, with decimals while it moves */
  position: SharedValue<number>
  /** The height of the curve */
  height: SharedValue<number>
}

/** One day on the curve. */
export const DayBubble = memo(function DayBubble({
  index,
  mark,
  isToday,
  position,
  height,
}: Props) {
  const { t, language } = useI18n()
  const look = mark ?? (isToday ? 'today' : 'regular')
  const color = { color: textColors[look] }
  const day = toDay(index)
  const { number, month } = dayParts(day, language)

  const centreSize = useSharedValue(CENTRE_SIZE)
  const fitText = ({ nativeEvent }: LayoutChangeEvent) => {
    const needed = nativeEvent.layout.width + TEXT_MARGIN
    centreSize.set(Math.min(MAX_CENTRE_SIZE, Math.max(CENTRE_SIZE, needed)))
  }

  const place = useDerivedValue(() => {
    const offset = index - position.get()
    const { x, y, size } = placeOnCurve(offset)
    // 1 in the middle, 0 from the next day on
    const closeness = Math.max(0, 1 - Math.abs(offset))
    return { offset, x, y, size: size + (centreSize.get() - CENTRE_SIZE) * closeness, closeness }
  })

  const bubbleStyle = useAnimatedStyle(() => ({
    // They disappear before the end of the curve, which is visible on a wide screen
    opacity:
      interpolate(Math.abs(place.get().offset), [4.5, 5.5], [1, 0], 'clamp') *
      interpolate(roomLeft(place.get(), height.get()), [-FADE, 0], [0, 1], 'clamp'),
    transform: [{ translateX: place.get().x }, { translateY: place.get().y }],
  }))
  const pictureStyle = useAnimatedStyle(() => ({
    transform: [{ scale: place.get().size / CENTRE_SIZE }],
  }))
  const smallTextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(place.get().closeness, [0.3, 0.6], [1, 0], 'clamp'),
  }))
  const largeTextStyle = useAnimatedStyle(() => ({
    opacity: interpolate(place.get().closeness, [0.5, 0.8], [0, 1], 'clamp'),
    transform: [{ scale: place.get().size / centreSize.get() }],
  }))
  const badgeStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: place.get().size * 0.333 },
      { translateY: place.get().size * -0.394 },
    ],
  }))

  // TODO: ask whether it was a period day when a bubble is pressed
  return (
    <Animated.View style={[styles.bubble, bubbleStyle]}>
      <Animated.View style={[styles.picture, pictureStyle]}>
        <Image source={pictures[look]} style={styles.fill} />
      </Animated.View>

      <Animated.View style={[styles.text, smallTextStyle]}>
        <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.number, color]}>
          {number}
        </AppText>
        <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.month, color]}>
          {month}
        </AppText>
        {isToday && <View style={[styles.dot, styles.smallDot]} />}
      </Animated.View>

      <Animated.View style={[styles.text, largeTextStyle]}>
        <View onLayout={fitText} style={styles.largeText}>
          <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.date, color]}>
            {shortDay(day, language)}
          </AppText>
          {isToday && (
            <>
              <View style={styles.dot} />
              <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.today, color]}>
                {t('today')}
              </AppText>
            </>
          )}
        </View>
      </Animated.View>

      {mark && (
        <Animated.View style={[styles.badge, badgeStyle]}>
          <DropIcon isPredicted={mark === 'predicted'} />
        </Animated.View>
      )}
    </Animated.View>
  )
})

const TEXT_BOX = 140
const BADGE_SIZE = 24

const styles = StyleSheet.create({
  // Without a size: everything inside is placed around this point
  bubble: { position: 'absolute', width: 0, height: 0 },
  picture: {
    position: 'absolute',
    left: -PICTURE_SIZE / 2,
    top: -PICTURE_SIZE / 2,
    width: PICTURE_SIZE,
    height: PICTURE_SIZE,
  },
  fill: { flex: 1 },
  text: {
    position: 'absolute',
    left: -TEXT_BOX / 2,
    top: -TEXT_BOX / 2,
    width: TEXT_BOX,
    height: TEXT_BOX,
    alignItems: 'center',
    justifyContent: 'center',
  },
  largeText: { alignItems: 'center' },
  number: { fontFamily: fonts.tabSelected, fontSize: 20, lineHeight: 28, marginBottom: -6 },
  month: { fontFamily: fonts.tabSelected, fontSize: 14, lineHeight: 20 },
  date: { fontFamily: fonts.tabSelected, fontSize: 24, lineHeight: 32 },
  today: { fontFamily: fonts.tabSelected, fontSize: 18, lineHeight: 22 },
  dot: {
    width: 8,
    height: 8,
    marginVertical: -2,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
  },
  smallDot: { position: 'absolute', top: TEXT_BOX / 2 + 20, width: 6, height: 6 },
  badge: {
    position: 'absolute',
    left: -BADGE_SIZE / 2,
    top: -BADGE_SIZE / 2,
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    boxShadow: '0px 2px 4px 0px #3C2A7A40',
  },
})

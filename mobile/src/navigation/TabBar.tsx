import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { useState } from 'react'
import {
  type FocusEvent,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { type TextKey, useI18n } from '../i18n/I18nProvider'
import { AppText } from '../ui/AppText'
import { Icon, type IconName } from '../ui/icons'
import { colors, fonts, MAX_CONTENT_WIDTH, MIN_TOUCH, radius, space } from '../ui/theme'

type Tab = {
  label: TextKey
  icon: IconName
  /** Room for the label on a small phone, where equal widths would cut the longest ones */
  minWidth: number
}

const tabs: Record<string, Tab> = {
  Feed: { label: 'tabFeed', icon: 'feed', minWidth: 40 },
  Encyclopedia: { label: 'tabEncyclopedia', icon: 'encyclopedia', minWidth: 94 },
  SafeSpace: { label: 'tabSafeSpace', icon: 'safe-space', minWidth: 84 },
  Settings: { label: 'tabSettings', icon: 'settings', minWidth: 60 },
}

/** The labels grow with the text size of the phone, but only as far as four of them fit. */
const MAX_FONT_SCALE = 1.2

/** The bar at the bottom, with the four sections of the app. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar}>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {state.routes.map(({ key, name }, index) => {
          const isSelected = index === state.index
          return (
            <TabItem
              key={key}
              tab={tabs[name]}
              isSelected={isSelected}
              onPress={() => {
                // The open section listens to this event to return to its first screen
                const event = navigation.emit({
                  type: 'tabPress',
                  target: key,
                  canPreventDefault: true,
                })
                if (!isSelected && !event.defaultPrevented) {
                  navigation.navigate(name)
                }
              }}
            />
          )
        })}
      </View>
    </SafeAreaView>
  )
}

type TabItemProps = { tab: Tab; isSelected: boolean; onPress(): void }

/** One section: its icon in a circle, and its name. All of it can be pressed. */
function TabItem({ tab: { label, icon, minWidth }, isSelected, onPress }: TabItemProps) {
  const { t } = useI18n()
  const fontScale = Math.min(useWindowDimensions().fontScale, MAX_FONT_SCALE)
  const [hasFocusRing, setHasFocusRing] = useState(false)

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityLabel={t(label)}
      aria-selected={isSelected}
      onPress={onPress}
      onFocus={(event) => setHasFocusRing(isKeyboardFocus(event))}
      onBlur={() => setHasFocusRing(false)}
      style={[styles.tab, { minWidth: minWidth * fontScale }, noOutline]}
    >
      {({ pressed }) => (
        <>
          <View>
            <View style={[styles.circle, isSelected && styles.selected]}>
              <Icon name={icon} color={isSelected ? colors.selectedBorder : colors.textMuted} />
            </View>
            {pressed && <View style={styles.pressed} />}
            {hasFocusRing && <View style={styles.focusRing} />}
          </View>
          <AppText
            variant="tab"
            numberOfLines={1}
            maxFontSizeMultiplier={MAX_FONT_SCALE}
            style={isSelected && styles.selectedLabel}
          >
            {t(label)}
          </AppText>
        </>
      )}
    </Pressable>
  )
}

/** In a browser, a click also gives the focus, but only the keyboard needs the ring. */
function isKeyboardFocus({ target }: FocusEvent) {
  return Platform.OS !== 'web' || (target as unknown as Element).matches(':focus-visible')
}

/** The ring replaces the outline of the browser. React Native has no type for this value. */
const noOutline = Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as ViewStyle)

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.tabBar },
  tabs: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: space.xs,
    paddingTop: space.s,
    paddingBottom: space.xs,
  },
  circle: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  selected: {
    borderWidth: 2,
    borderColor: colors.selectedBorder,
    backgroundColor: colors.selectedSoft,
  },
  pressed: {
    ...StyleSheet.absoluteFill,
    // It appears under the mouse: without this, a browser loses the click
    pointerEvents: 'none',
    borderRadius: radius.pill,
    backgroundColor: colors.pressedOverlay,
  },
  focusRing: {
    pointerEvents: 'none',
    position: 'absolute',
    top: -5,
    right: -5,
    bottom: -5,
    left: -5,
    borderWidth: 3,
    borderColor: colors.focusRing,
    borderRadius: radius.pill,
  },
  selectedLabel: { fontFamily: fonts.tabSelected, color: colors.selectedBorder },
})

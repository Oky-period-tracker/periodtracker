import type { BottomTabBarProps } from '@react-navigation/bottom-tabs'
import { Pressable, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { type TextKey, useI18n } from '../i18n/I18nProvider'
import { AppText } from '../ui/AppText'
import { SymbolIcon, type SymbolName } from '../ui/SymbolIcon'
import { colors, MAX_CONTENT_WIDTH, radius, space } from '../ui/theme'

const tabs: Record<string, { label: TextKey; icon: SymbolName }> = {
  Feed: { label: 'tabFeed', icon: 'feed' },
  Encyclopedia: { label: 'tabEncyclopedia', icon: 'book' },
  SafeSpace: { label: 'tabSafeSpace', icon: 'diary' },
  Settings: { label: 'tabSettings', icon: 'gear' },
}

/** The bar at the bottom, with the four sections of the app. */
export function TabBar({ state, navigation }: BottomTabBarProps) {
  const { t } = useI18n()

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.bar}>
      <View accessibilityRole="tablist" style={styles.tabs}>
        {state.routes.map(({ key, name }, index) => {
          const { label, icon } = tabs[name]
          const isSelected = index === state.index
          return (
            <Pressable
              key={key}
              accessibilityRole="tab"
              accessibilityLabel={t(label)}
              aria-selected={isSelected}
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
              style={styles.tab}
            >
              <View style={[styles.circle, isSelected && styles.selected]}>
                <SymbolIcon
                  name={icon}
                  size={21}
                  color={isSelected ? colors.onSelected : colors.tabIcon}
                  strokeWidth={1.8}
                />
              </View>
              <AppText variant="tab" numberOfLines={1} maxFontSizeMultiplier={1.2}>
                {t(label)}
              </AppText>
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.tabBar },
  tabs: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingVertical: space.s,
  },
  tab: { flex: 1, alignItems: 'center', gap: space.xs },
  circle: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.fieldBorder,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.selected, borderColor: colors.selectedBorder },
})

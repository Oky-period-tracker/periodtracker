import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { AppText } from '../../ui/AppText'
import { SymbolIcon, type SymbolName } from '../../ui/SymbolIcon'
import { colors, MIN_TOUCH, radius, space } from '../../ui/theme'

type RowProps = {
  label: string
  detail?: string
  icon: SymbolName
  color: keyof typeof colors.symbols
  isDanger?: boolean
  onPress(): void
}

export function SettingsRow({ label, detail, icon, color, isDanger = false, onPress }: RowProps) {
  return (
    <PressableRow label={label} detail={detail} onPress={onPress}>
      <View style={[styles.icon, { backgroundColor: colors.symbols[color] }]}>
        <SymbolIcon name={icon} size={16} color={colors.onDark} />
      </View>
      <View style={styles.texts}>
        <AppText variant="label" style={isDanger && styles.danger}>
          {label}
        </AppText>
        {detail && <AppText variant="small">{detail}</AppText>}
      </View>
      <SymbolIcon
        name="chevronRight"
        size={22}
        color={isDanger ? colors.danger : colors.symbols.orange}
      />
    </PressableRow>
  )
}

type PressableRowProps = {
  label: string
  detail?: string
  onPress(): void
  children: ReactNode
}

export function PressableRow({ label, detail, onPress, children }: PressableRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  )
}

export function SettingsGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.group}>
      {title && (
        <AppText variant="small" accessibilityRole="header" style={styles.title}>
          {title}
        </AppText>
      )}
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  group: {
    paddingVertical: space.xs,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  title: {
    paddingHorizontal: space.l,
    paddingTop: space.s,
    fontWeight: 'bold',
    color: colors.sectionTitle,
  },
  row: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.m,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
  },
  pressed: { backgroundColor: colors.divider },
  icon: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  danger: { color: colors.danger },
})

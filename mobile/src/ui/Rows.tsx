import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { AppText } from './AppText'
import { SymbolIcon } from './SymbolIcon'
import { colors, fonts, MIN_TOUCH, radius, space } from './theme'

/** A white card with rows to press */
export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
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

type PressableRowProps = {
  label: string
  detail?: string
  /** For a row that opens something below it */
  isExpanded?: boolean
  /** Between this row and the one above */
  hasLine?: boolean
  onPress(): void
  children: ReactNode
}

/** A row that reacts to a press, with any content. */
export function PressableRow({
  label,
  detail,
  isExpanded,
  hasLine = false,
  onPress,
  children,
}: PressableRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      aria-expanded={isExpanded}
      onPress={onPress}
      style={({ pressed }) => [styles.row, hasLine && styles.line, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  )
}

type LinkRowProps = Omit<PressableRowProps, 'children' | 'isExpanded'> & {
  icon?: ReactNode
  isDanger?: boolean
}

/** A row that leads somewhere */
export function LinkRow({ icon, isDanger = false, ...row }: LinkRowProps) {
  return (
    <PressableRow {...row}>
      {icon}
      <View style={styles.texts}>
        <AppText variant="label" style={isDanger && styles.danger}>
          {row.label}
        </AppText>
        {row.detail && <AppText variant="small">{row.detail}</AppText>}
      </View>
      <SymbolIcon
        name="chevronRight"
        size={22}
        color={isDanger ? colors.danger : colors.symbols.orange}
      />
    </PressableRow>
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
    fontFamily: fonts.bold,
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
  line: { borderTopWidth: 1, borderTopColor: colors.divider },
  pressed: { backgroundColor: colors.divider },
  texts: { flex: 1 },
  danger: { color: colors.danger },
})

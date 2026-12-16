import type { ReactNode } from 'react'
import { Pressable, StyleSheet } from 'react-native'

import { AppText } from './AppText'
import { colors, MIN_TOUCH, radius, space } from './theme'

type Props = { label: string; selected: boolean; onPress(): void; icon?: ReactNode }

/** One of a few choices, for example "Village". */
export function ChoiceButton({ label, selected, onPress, icon }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      aria-checked={selected}
      onPress={onPress}
      style={[styles.choice, selected && styles.selected]}
    >
      {icon}
      <AppText style={[styles.label, selected && styles.selectedLabel]}>{label}</AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  choice: {
    flexGrow: 1,
    flexBasis: '45%',
    minHeight: MIN_TOUCH,
    padding: space.s,
    gap: space.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.fieldBorder,
    borderRadius: radius.field,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.selected, borderColor: colors.selectedBorder },
  label: { textAlign: 'center' },
  selectedLabel: { color: colors.onSelected },
})

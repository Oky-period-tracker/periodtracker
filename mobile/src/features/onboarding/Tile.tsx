import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { AppText } from '../../ui/AppText'
import { CheckIcon } from '../../ui/icons'
import { colors, radius, space } from '../../ui/theme'

type Props = {
  label: string
  selected?: boolean // without it, the tile is a button and not a choice
  onPress(): void
  width: '31%' | '48%'
  height: number
  children: ReactNode
}

export function Tile({ label, selected, onPress, width, height, children }: Props) {
  return (
    <Pressable
      accessibilityRole={selected === undefined ? 'button' : 'radio'}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { checked: selected }}
      onPress={onPress}
      style={[styles.tile, { width, minHeight: height }, selected && styles.selected]}
    >
      {children}
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      {selected && (
        <View style={styles.check}>
          <CheckIcon size={13} color={colors.onDark} />
        </View>
      )}
    </Pressable>
  )
}

export function TileGrid({ children }: { children: ReactNode }) {
  return (
    <View accessibilityRole="radiogroup" style={styles.grid}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: space.m,
  },
  tile: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.xs,
    padding: space.s,
    borderWidth: 3,
    borderColor: colors.surface,
    borderRadius: 34,
    backgroundColor: colors.surface,
  },
  selected: { borderColor: colors.selectedBorder },
  label: { textAlign: 'center' },
  check: {
    position: 'absolute',
    right: 10,
    top: 10,
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.selectedBorder,
  },
})

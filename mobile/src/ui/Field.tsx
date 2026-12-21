import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { AppText } from './AppText'
import { colors, MIN_TOUCH, radius, space } from './theme'

type Props = { label: string; hint?: string; error?: string; children: ReactNode }

/** A question of a form: its label, the field, then a hint or an error. */
export function Field({ label, hint, error, children }: Props) {
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      {children}
      {hint && !error && <AppText variant="small">{hint}</AppText>}
      {error && (
        <AppText variant="error" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  )
}

const styles = StyleSheet.create({ field: { gap: space.s } })

/** The border shared by all fields. */
export const fieldBox = StyleSheet.create({
  box: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.fieldBorder,
    borderRadius: radius.field,
    backgroundColor: colors.surface,
  },
  invalid: { borderColor: colors.error },
})

import { useRef, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'

import { AppText } from './AppText'
import { colors, MIN_TOUCH, radius, space } from './theme'

type Props = {
  label: string
  onPress(): void | Promise<void>
  variant?: 'primary' | 'plain'
  disabled?: boolean
}

export function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  // A double tap must not create two accounts
  const isRunning = useRef(false)
  const [isBusy, setIsBusy] = useState(false)

  const run = async () => {
    isRunning.current = true
    try {
      const action = onPress()
      if (action) {
        setIsBusy(true)
        await action
      }
    } finally {
      isRunning.current = false
      setIsBusy(false)
    }
  }

  const handlePress = () => {
    if (!isRunning.current) {
      void run()
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, busy: isBusy }}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' ? styles.primary : styles.plain,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText variant="label" style={[styles.label, isBusy && styles.hidden]}>
        {label}
      </AppText>
      {isBusy && <ActivityIndicator color={colors.onPrimary} style={styles.busy} />}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: {
    minHeight: MIN_TOUCH,
    minWidth: 110,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
    borderRadius: radius.field,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: { backgroundColor: colors.primary },
  plain: { backgroundColor: colors.surface },
  pressed: { opacity: 0.8 },
  busy: StyleSheet.absoluteFill,
  hidden: { opacity: 0 },
  disabled: { opacity: 0.45 },
  label: { color: colors.onPrimary, textAlign: 'center' },
})

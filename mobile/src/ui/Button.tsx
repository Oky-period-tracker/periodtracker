import { useRef, useState } from 'react'
import { ActivityIndicator, Pressable, StyleSheet } from 'react-native'

import { AppText } from './AppText'
import { colors, MIN_TOUCH, radius, space } from './theme'

const variants = {
  primary: { background: colors.primary, text: colors.onPrimary },
  plain: { background: colors.surface, text: colors.onPrimary },
  danger: { background: colors.danger, text: colors.onDark },
  calm: { background: colors.calm, text: colors.onDark },
}

type Props = {
  label: string
  onPress(): void | Promise<void>
  variant?: keyof typeof variants
  disabled?: boolean
}

/**
 * The main button of the app. When `onPress` returns a promise, it shows that it is busy,
 * and ignores other presses until the promise ends.
 */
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
      aria-disabled={disabled}
      aria-busy={isBusy}
      disabled={disabled}
      onPress={handlePress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: variants[variant].background },
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <AppText
        variant="label"
        style={[styles.label, { color: variants[variant].text }, isBusy && styles.hidden]}
      >
        {label}
      </AppText>
      {isBusy && <ActivityIndicator color={variants[variant].text} style={styles.busy} />}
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
  pressed: { opacity: 0.8 },
  busy: StyleSheet.absoluteFill,
  hidden: { opacity: 0 },
  disabled: { opacity: 0.45 },
  label: { textAlign: 'center' },
})

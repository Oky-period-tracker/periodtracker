import { type ReactNode, useState } from 'react'
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native'

import { Field, fieldBox } from './Field'
import { colors, fonts, space } from './theme'

/** Shared with PasswordField. */
export type TextFieldProps = {
  label: string
  value: string
  onChangeText(value: string): void
  placeholder?: string
  hint?: string
  error?: string
  /**
   * Shown as a hint, then as an error once the user leaves the field without meeting it.
   * It is always on the page, so leaving the field never moves the button being pressed.
   */
  rule?: { text: string; isMet: boolean }
}

type Props = TextFieldProps & { input?: TextInputProps; right?: ReactNode }

/** A field to type in. */
export function TextField({ label, hint, error, rule, input, right, ...props }: Props) {
  const [hasLeft, setHasLeft] = useState(false)
  const shownError = error ?? (hasLeft && rule?.isMet === false ? rule.text : undefined)

  return (
    <Field label={label} hint={hint ?? rule?.text} error={shownError}>
      <View style={[fieldBox.box, shownError ? fieldBox.invalid : null]}>
        <TextInput
          accessibilityLabel={label}
          autoCorrect={false}
          onBlur={() => setHasLeft(true)}
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          {...props}
          {...input}
        />
        {right}
      </View>
    </Field>
  )
}

const styles = StyleSheet.create({
  input: {
    flex: 1,
    alignSelf: 'stretch', // the whole box reacts to a tap
    minWidth: 0,
    paddingHorizontal: space.m,
    paddingVertical: space.s,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
})

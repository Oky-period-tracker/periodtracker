import { useState } from 'react'
import { Pressable, StyleSheet } from 'react-native'

import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { TextField, type TextFieldProps } from './TextField'
import { colors, MIN_TOUCH, space } from './theme'

/** A text field that hides what is typed, with a button to show it. */
export function PasswordField(props: TextFieldProps) {
  const { t } = useI18n()
  const [isVisible, setIsVisible] = useState(false)
  const action = t(isVisible ? 'hide' : 'show')

  return (
    <TextField
      {...props}
      input={{ secureTextEntry: !isVisible, autoCapitalize: 'none', autoComplete: 'off' }}
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${action}: ${props.label}`}
          onPress={() => setIsVisible(!isVisible)}
          style={styles.toggle}
        >
          <AppText variant="label" style={styles.text}>
            {action}
          </AppText>
        </Pressable>
      }
    />
  )
}

const styles = StyleSheet.create({
  toggle: { minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: space.m },
  text: { color: colors.link },
})

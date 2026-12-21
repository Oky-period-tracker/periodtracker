import { Pressable, StyleSheet } from 'react-native'

import { AppText } from './AppText'
import { colors, MIN_TOUCH } from './theme'

/** A link on a line of its own. */
export function LinkText({ label, onPress }: { label: string; onPress(): void }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.link}
    >
      <AppText variant="label" style={styles.text}>
        {label}
      </AppText>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  link: { minHeight: MIN_TOUCH, justifyContent: 'center', alignSelf: 'flex-start' },
  text: { color: colors.link, textDecorationLine: 'underline' },
})

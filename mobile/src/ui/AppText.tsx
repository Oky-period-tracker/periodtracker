import { StyleSheet, Text, type TextProps } from 'react-native'

import { colors, fonts } from './theme'

type Variant = keyof typeof styles

/** Every text of the app. The variant gives its font, size and colour. */
export function AppText({
  variant = 'body',
  style,
  ...props
}: TextProps & {
  variant?: Variant
}) {
  return <Text style={[styles[variant], style]} {...props} />
}

const styles = StyleSheet.create({
  display: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 40, color: colors.text },
  title: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 26, color: colors.text },
  header: { fontFamily: fonts.header, fontSize: 22, lineHeight: 26, color: colors.text },
  label: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 20, color: colors.text },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22, color: colors.text },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, color: colors.textMuted },
  tab: { fontFamily: fonts.tab, fontSize: 14, lineHeight: 20, color: colors.textMuted },
  error: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 19, color: colors.error },
})

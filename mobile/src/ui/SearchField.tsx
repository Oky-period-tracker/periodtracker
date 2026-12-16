import { useState } from 'react'
import { Platform, Pressable, StyleSheet, TextInput, type TextStyle, View } from 'react-native'

import { useI18n } from '../i18n/I18nProvider'
import { CrossIcon } from './icons'
import { SymbolIcon } from './SymbolIcon'
import { colors, fonts, MIN_TOUCH, radius, space } from './theme'

type Props = {
  label: string
  placeholder: string
  value: string
  onChangeText(value: string): void
}

/** A rounded field to search, with a button to clear it. */
export function SearchField({ label, placeholder, value, onChangeText }: Props) {
  const { t } = useI18n()
  const [isFocused, setIsFocused] = useState(false)

  return (
    <View style={[styles.box, isFocused && styles.focused]}>
      <SymbolIcon name="search" size={20} color={colors.textMuted} />
      <TextInput
        accessibilityLabel={label}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        returnKeyType="search"
        value={value}
        onChangeText={onChangeText}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        style={[styles.input, noOutline]}
      />
      {value !== '' && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('clearSearch')}
          onPress={() => onChangeText('')}
          style={styles.clear}
        >
          <CrossIcon size={18} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  )
}

/** On the web, the whole box shows the focus. React Native has no type for this value. */
const noOutline = Platform.OS === 'web' && ({ outlineStyle: 'none' } as unknown as TextStyle)

const styles = StyleSheet.create({
  box: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: space.l,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.surface,
  },
  focused: { borderColor: colors.link },
  input: {
    flex: 1,
    alignSelf: 'stretch',
    minWidth: 0,
    paddingHorizontal: space.m,
    paddingVertical: space.s,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
  clear: { width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' },
})

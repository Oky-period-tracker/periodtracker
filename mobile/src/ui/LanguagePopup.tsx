import { type ComponentRef, useRef, useState } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { type Language, languages, useI18n } from '../i18n/I18nProvider'
import { Button } from './Button'
import { ChoiceButton } from './ChoiceButton'
import { Popup } from './Popup'
import { space } from './theme'

/** Changes the language of the app. */
export function LanguagePopup({ onClose }: { onClose(): void }) {
  const { t, language, setLanguage } = useI18n()
  const [selected, setSelected] = useState<Language>(language)
  const list = useRef<ComponentRef<typeof ScrollView>>(null)

  return (
    <Popup visible onClose={onClose} title={t('language')} scrolls={false}>
      <ScrollView
        ref={list}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('language')}
        style={styles.list}
        contentContainerStyle={styles.languages}
      >
        {languages.map(({ value, label }) => (
          <View
            key={value}
            style={styles.row}
            onLayout={({ nativeEvent }) => {
              if (value === language) {
                list.current?.scrollTo({ y: nativeEvent.layout.y, animated: false })
              }
            }}
          >
            <ChoiceButton
              label={label}
              selected={value === selected}
              onPress={() => setSelected(value)}
            />
          </View>
        ))}
      </ScrollView>
      <Button
        label={t('confirm')}
        onPress={() => {
          setLanguage(selected)
          onClose()
        }}
      />
    </Popup>
  )
}

const styles = StyleSheet.create({
  list: { flexGrow: 0 },
  languages: { gap: space.s },
  row: { flexDirection: 'row' },
})

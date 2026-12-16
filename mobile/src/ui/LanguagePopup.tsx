import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { type Language, languages, useI18n } from '../i18n/I18nProvider'
import { Button } from './Button'
import { ChoiceButton } from './ChoiceButton'
import { Popup } from './Popup'
import { space } from './theme'

/** Changes the language of the app. */
export function LanguagePopup({ onClose }: { onClose(): void }) {
  const { t, language, setLanguage } = useI18n()
  const [selected, setSelected] = useState<Language>(language)

  return (
    <Popup visible onClose={onClose} title={t('language')}>
      <View accessibilityRole="radiogroup" style={styles.languages}>
        {languages.map(({ value, label }) => (
          <ChoiceButton
            key={value}
            label={label}
            selected={value === selected}
            onPress={() => setSelected(value)}
          />
        ))}
      </View>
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
  languages: { gap: space.s },
})

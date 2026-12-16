import { useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { type Language, languages, useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ChoiceButton } from '../../ui/ChoiceButton'
import { OkyFace } from '../../ui/OkyFace'
import { Popup } from '../../ui/Popup'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { space } from '../../ui/theme'

export function WelcomeScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const accounts = useAccounts()
  const [hasFailed, setHasFailed] = useState(false)
  const [isLanguageOpen, setIsLanguageOpen] = useState(false)

  const comeBack = async () => {
    setHasFailed(false)
    try {
      const profiles = await accounts.listProfiles()
      navigation.navigate(profiles.length > 0 ? 'WhosUsingOky' : 'AccountNotFound')
    } catch {
      setHasFailed(true)
    }
  }

  return (
    <ScreenLayout>
      <View style={styles.body}>
        <OkyFace size={92} />
        <AppText variant="display" accessibilityRole="header">
          {t('welcomeTitle')}
        </AppText>
        <AppText variant="label">{t('welcomeText')}</AppText>
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button label={t('letsBegin')} onPress={() => navigation.navigate('BeforeWeBegin')} />
          </View>
          <View style={styles.action}>
            <Button label={t('imBack')} variant="plain" onPress={comeBack} />
          </View>
        </View>
        {hasFailed && (
          <Card>
            <AppText variant="error" accessibilityLiveRegion="polite">
              {t('somethingWentWrong')}
            </AppText>
          </Card>
        )}
      </View>
      <View style={styles.language}>
        <Button label={t('language')} variant="plain" onPress={() => setIsLanguageOpen(true)} />
      </View>
      {isLanguageOpen && <LanguagePopup onClose={() => setIsLanguageOpen(false)} />}
    </ScreenLayout>
  )
}

function LanguagePopup({ onClose }: { onClose(): void }) {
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
  body: { gap: space.l, paddingTop: space.xl },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.l, marginTop: space.l },
  action: { flexGrow: 1, flexBasis: 140 },
  language: { flexGrow: 1, justifyContent: 'flex-end', alignItems: 'flex-end' },
  languages: { gap: space.s },
})

import { useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/I18nProvider'
import { startFrom } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ComingSoon } from '../../ui/ComingSoon'
import { LinkText } from '../../ui/LinkText'
import { PasswordField } from '../../ui/PasswordField'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { TextField } from '../../ui/TextField'
import { useLogIn } from './useLogIn'

/** Logs in with a nickname, for a profile that is not on this phone. */
export function LogInScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { logIn, error, clearError } = useLogIn('wrongCredentials')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false)

  return (
    <ScreenLayout
      onBack={() =>
        navigation.canGoBack() ? navigation.goBack() : navigation.dispatch(startFrom('Welcome'))
      }
    >
      <SpeechBubble title={t('logInTitle')} text={t('logInText')} />
      <Card>
        <TextField
          label={t('yourNickname')}
          placeholder={t('nicknamePlaceholder')}
          value={name}
          onChangeText={(value) => {
            setName(value)
            clearError()
          }}
        />
        <PasswordField
          label={t('yourPassword')}
          placeholder={t('passwordPlaceholder')}
          value={password}
          onChangeText={(value) => {
            setPassword(value)
            clearError()
          }}
          hint={t('onlineNeeded')}
        />
        {error && (
          <AppText variant="error" accessibilityLiveRegion="polite">
            {t(error)}
          </AppText>
        )}
        <LinkText label={t('cantLogIn')} onPress={() => setIsComingSoonOpen(true)} />
      </Card>
      <View style={styles.action}>
        <Button
          label={t('logIn')}
          disabled={!name.trim() || !password.trim()}
          onPress={() => logIn(name, password)}
        />
      </View>
      <ComingSoon visible={isComingSoonOpen} onClose={() => setIsComingSoonOpen(false)} />
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  action: { alignItems: 'center' },
})

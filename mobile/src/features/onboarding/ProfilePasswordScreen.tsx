import { type StaticScreenProps, useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import type { Profile } from '../../core/accounts/types'
import { useI18n } from '../../i18n/I18nProvider'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { PasswordField } from '../../ui/PasswordField'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { useLogIn } from './useLogIn'

/** Asks for the password of the profile chosen in "Who's using Oky?". */
export function ProfilePasswordScreen({ route }: StaticScreenProps<{ profile: Profile }>) {
  const { profile } = route.params
  const { t } = useI18n()
  const navigation = useNavigation()
  const { logIn, error, clearError } = useLogIn('wrongPassword')
  const [password, setPassword] = useState('')

  return (
    <ScreenLayout theme={profile.theme} onBack={navigation.goBack}>
      <SpeechBubble
        title={t('profilePasswordTitle', { name: profile.name })}
        text={t('profilePasswordText')}
        speaker={profile.avatar}
      />
      <Card>
        <PasswordField
          label={t('yourPassword')}
          placeholder={t('passwordPlaceholder')}
          value={password}
          onChangeText={(value) => {
            setPassword(value)
            clearError()
          }}
          error={error && t(error)}
        />
      </Card>
      <View style={styles.action}>
        <Button
          label={t('logIn')}
          disabled={!password.trim()}
          onPress={() => logIn(profile.name, password)}
        />
      </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({ action: { alignItems: 'center' } })

import { useNavigation } from '@react-navigation/native'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Icon } from '../../ui/icons'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { colors, radius, space } from '../../ui/theme'

/** For somebody who comes back on a phone without any profile. */
export function AccountNotFoundScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()

  return (
    <ScreenLayout onBack={navigation.goBack}>
      <SpeechBubble title={t('notFoundTitle')} text={t('notFoundText')} />
      <Card>
        <View style={styles.row}>
          <View style={styles.lock}>
            <Icon name="lock" size={16} color={colors.onDark} />
          </View>
          <View style={styles.text}>
            <AppText variant="label">{t('nothingDeletedTitle')}</AppText>
            <AppText>{t('nothingDeletedText')}</AppText>
          </View>
        </View>
      </Card>
      <View style={styles.actions}>
        <Button label={t('logIn')} onPress={() => navigation.navigate('LogIn')} />
        <Button
          label={t('startNewAccount')}
          variant="plain"
          onPress={() => navigation.navigate('BeforeWeBegin')}
        />
      </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.m },
  lock: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.cloudPending,
  },
  text: { flex: 1 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: space.l },
})

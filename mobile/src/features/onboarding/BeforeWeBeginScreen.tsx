import { useNavigation } from '@react-navigation/native'
import { type ReactNode, useEffect } from 'react'
import { StyleSheet, View } from 'react-native'

import { useI18n } from '../../i18n/I18nProvider'
import { startFrom } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { Icon } from '../../ui/icons'
import { LinkText } from '../../ui/LinkText'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { colors, radius, space } from '../../ui/theme'
import { useSignUp } from './SignUpContext'

/** What to know and to agree with before the sign-up. */
export function BeforeWeBeginScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { clear } = useSignUp()

  // The sign-up starts here. Leaving it forgets the answers: the next person may use this phone
  useEffect(() => clear, [clear])

  return (
    <ScreenLayout
      onBack={() =>
        navigation.canGoBack() ? navigation.goBack() : navigation.dispatch(startFrom('Welcome'))
      }
      footer={
        <View style={styles.agree}>
          <Button
            label={t('agreeAndContinue')}
            onPress={() => navigation.navigate('ChooseAvatar')}
          />
        </View>
      }
    >
      <SpeechBubble title={t('beforeTitle')} text={t('beforeText')} />
      <Card>
        <Point
          color={colors.points.green}
          title={t('notForProfitTitle')}
          text={t('notForProfitText')}
        />
        <Point color={colors.points.blue} title={t('privateTitle')} text={t('privateText')}>
          <LinkText
            label={t('privacyPolicy')}
            onPress={() => navigation.navigate('Legal', { document: 'privacy' })}
          />
        </Point>
        <Point color={colors.points.pink} title={t('inControlTitle')} text={t('inControlText')} />
        <Point color={colors.points.orange} title={t('friendlyTitle')} text={t('friendlyText')}>
          <LinkText
            label={t('termsAndConditions')}
            onPress={() => navigation.navigate('Legal', { document: 'terms' })}
          />
        </Point>
      </Card>
    </ScreenLayout>
  )
}

type PointProps = { color: string; title: string; text: string; children?: ReactNode }

/** One of the points to know, with its check mark. */
function Point({ color, title, text, children }: PointProps) {
  return (
    <View style={styles.point}>
      <View style={[styles.check, { backgroundColor: color }]}>
        <Icon name="check" size={16} color={colors.onDark} />
      </View>
      <View style={styles.pointText}>
        <AppText variant="label">{title}</AppText>
        <AppText>{text}</AppText>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  agree: { flex: 1, alignItems: 'center' },
  point: { flexDirection: 'row', gap: space.m },
  check: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointText: { flex: 1, gap: 2 },
})

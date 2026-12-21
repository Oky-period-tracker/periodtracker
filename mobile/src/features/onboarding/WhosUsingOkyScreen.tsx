import { useNavigation } from '@react-navigation/native'
import { useCallback, useEffect, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import type { Profile } from '../../core/accounts/types'
import { useI18n } from '../../i18n/I18nProvider'
import { startFrom } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Avatar } from '../../ui/Avatar'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { CloudIcon, Icon } from '../../ui/icons'
import { LinkText } from '../../ui/LinkText'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { colors, radius, space } from '../../ui/theme'

/** The profiles on this phone. People often share one. */
export function WhosUsingOkyScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const accounts = useAccounts()
  const [profiles, setProfiles] = useState<Profile[]>([])

  const [hasFailed, setHasFailed] = useState(false)

  const load = useCallback(
    () =>
      accounts.listProfiles().then(
        (found) => {
          setProfiles(found)
          setHasFailed(false)
        },
        () => setHasFailed(true),
      ),
    [accounts],
  )

  useEffect(() => {
    void load()
    return accounts.onChange(() => void load())
  }, [accounts, load])

  return (
    <ScreenLayout
      onBack={() =>
        navigation.canGoBack() ? navigation.goBack() : navigation.dispatch(startFrom('Welcome'))
      }
    >
      <SpeechBubble title={t('whoTitle')} text={t('whoText')} />
      {hasFailed && (
        <Card>
          <AppText variant="error" accessibilityLiveRegion="polite">
            {t('somethingWentWrong')}
          </AppText>
          <Button label={t('tryAgain')} onPress={load} />
        </Card>
      )}
      <View style={styles.grid}>
        {profiles.map((profile) => (
          <Pressable
            key={profile.id}
            accessibilityRole="button"
            accessibilityLabel={`${profile.name}, ${t(profile.savedOnline ? 'savedOnline' : 'savedOnPhone')}`}
            onPress={() => navigation.navigate('ProfilePassword', { profile })}
            style={styles.profile}
          >
            <View style={styles.picture}>
              <Avatar id={profile.avatar} size={64} />
            </View>
            <View style={styles.cloud}>
              <CloudIcon size={20} savedOnline={profile.savedOnline} />
            </View>
            <AppText variant="label" numberOfLines={2} style={styles.name}>
              {profile.name}
            </AppText>
          </Pressable>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('newProfile')}
          onPress={() => navigation.navigate('BeforeWeBegin')}
          style={styles.profile}
        >
          <View style={[styles.picture, styles.newPicture]}>
            <View style={styles.plus}>
              <Icon name="add" color={colors.onDark} />
            </View>
          </View>
          <AppText variant="label" style={styles.name}>
            {t('newProfile')}
          </AppText>
        </Pressable>
      </View>
      <Card>
        <AppText variant="label">{t('cloudsTitle')}</AppText>
        {[true, false].map((savedOnline) => (
          <View key={String(savedOnline)} style={styles.legend}>
            <CloudIcon savedOnline={savedOnline} />
            <AppText style={styles.legendText}>
              {t(savedOnline ? 'savedOnline' : 'savedOnPhone')}
            </AppText>
          </View>
        ))}
      </Card>
      <Card>
        <View>
          <AppText variant="label">{t('profileMissingTitle')}</AppText>
          <AppText>{t('profileMissingText')}</AppText>
          <LinkText label={t('logIn')} onPress={() => navigation.navigate('LogIn')} />
        </View>
      </Card>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '3.5%', rowGap: space.l },
  profile: { width: '31%', alignItems: 'center', gap: space.xs },
  picture: {
    width: '100%',
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: colors.selected,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  newPicture: { borderColor: colors.divider },
  plus: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.back,
  },
  cloud: {
    position: 'absolute',
    right: 0,
    top: -4,
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  name: { textAlign: 'center' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: space.s },
  legendText: { flex: 1 },
})

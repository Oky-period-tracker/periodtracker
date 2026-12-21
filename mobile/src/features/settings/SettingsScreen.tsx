import { type NavigationProp, useNavigation } from '@react-navigation/native'
import { useState } from 'react'
import { Share, StyleSheet, View } from 'react-native'

import { useProfile } from '../../core/accounts/SessionContext'
import { languages, useI18n } from '../../i18n/I18nProvider'
import type { SettingsParams } from '../../navigation/MainTabs'
import { AppText } from '../../ui/AppText'
import { Avatar } from '../../ui/Avatar'
import { avatars } from '../../ui/avatars'
import { ComingSoon } from '../../ui/ComingSoon'
import { CloudIcon, Icon } from '../../ui/icons'
import { LanguagePopup } from '../../ui/LanguagePopup'
import { Popup } from '../../ui/Popup'
import { PressableRow, RowGroup } from '../../ui/Rows'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { colors, space } from '../../ui/theme'
import { themeNames } from '../profile/ThemePicker'
import { DeleteAccountPopup } from './DeleteAccountPopup'
import { LogOutPopup } from './LogOutPopup'
import { SettingsRow } from './SettingsRow'

type OpenPopup = 'language' | 'logOut' | 'delete' | 'share' | 'comingSoon'

/** The first page of the settings. */
export function SettingsScreen() {
  const { t, language } = useI18n()
  const navigation = useNavigation<NavigationProp<SettingsParams>>()
  const profile = useProfile()
  const [popup, setPopup] = useState<OpenPopup>()
  const closePopup = () => setPopup(undefined)

  const share = async () => {
    try {
      await Share.share({ message: t('shareMessage') })
    } catch (error) {
      // Closing the share sheet of a browser is not a failure
      if (!(error instanceof Error && error.name === 'AbortError')) {
        setPopup('share')
      }
    }
  }

  const savedWhere = profile.savedOnline ? 'savedOnline' : 'onThisPhone'
  const profileDetail = `${t(profile.needsOtherName ? 'needsOtherName' : savedWhere)} · ${t('editMyProfile')}`

  return (
    <ScreenLayout title={t('tabSettings')}>
      <RowGroup>
        <PressableRow
          label={profile.name}
          detail={profileDetail}
          onPress={() => navigation.navigate('MyProfile')}
        >
          <Avatar id={profile.avatar} size={48} />
          <View style={styles.texts}>
            <AppText variant="title">{profile.name}</AppText>
            <View style={styles.saved}>
              <CloudIcon size={16} savedOnline={profile.savedOnline} />
              <AppText variant="small" style={styles.texts}>
                {profileDetail}
              </AppText>
            </View>
          </View>
          <Icon name="chevron-right" color={colors.symbols.orange} />
        </PressableRow>
        <SettingsRow
          label={t('switchOrLogOut')}
          icon="switch-profile"
          color="orange"
          onPress={() => setPopup('logOut')}
        />
      </RowGroup>

      <RowGroup title={t('makeOkyYours')}>
        <SettingsRow
          label={t('myFriend')}
          detail={avatars.find(({ id }) => id === profile.avatar)?.name}
          icon="friend"
          color="pink"
          onPress={() => navigation.navigate('MyFriend')}
        />
        <SettingsRow
          label={t('myBackground')}
          detail={t(themeNames[profile.theme])}
          icon="background"
          color="blue"
          onPress={() => navigation.navigate('MyBackground')}
        />
        <SettingsRow
          label={t('language')}
          detail={languages.find(({ value }) => value === language)?.label}
          icon="language"
          color="green"
          onPress={() => setPopup('language')}
        />
      </RowGroup>

      <RowGroup>
        <SettingsRow
          label={t('tabSafeSpace')}
          detail={t('safeSpaceDetail')}
          icon="safe-space"
          color="purple"
          onPress={() => setPopup('comingSoon')}
        />
      </RowGroup>

      <RowGroup>
        <SettingsRow
          label={t('tutorials')}
          detail={t('tutorialsDetail')}
          icon="tutorials"
          color="navy"
          onPress={() => setPopup('comingSoon')}
        />
      </RowGroup>

      <RowGroup title={t('aboutOky')}>
        <SettingsRow
          label={t('aboutOky')}
          icon="info"
          color="grey"
          onPress={() => setPopup('comingSoon')}
        />
        <SettingsRow
          label={t('termsAndConditions')}
          icon="terms"
          color="grey"
          onPress={() => navigation.navigate('SettingsLegal', { document: 'terms' })}
        />
        <SettingsRow
          label={t('privacyPolicy')}
          icon="privacy"
          color="grey"
          onPress={() => navigation.navigate('SettingsLegal', { document: 'privacy' })}
        />
        <SettingsRow
          label={t('contactOky')}
          icon="contact"
          color="navy"
          onPress={() => setPopup('comingSoon')}
        />
        <SettingsRow label={t('shareOky')} icon="share" color="green" onPress={share} />
      </RowGroup>

      <RowGroup>
        <SettingsRow
          label={t('deleteMyAccount')}
          icon="delete"
          color="red"
          isDanger
          onPress={() => setPopup('delete')}
        />
      </RowGroup>

      {popup === 'language' && <LanguagePopup onClose={closePopup} />}
      {popup === 'logOut' && <LogOutPopup onClose={closePopup} />}
      {popup === 'delete' && <DeleteAccountPopup onClose={closePopup} />}
      <Popup visible={popup === 'share'} onClose={closePopup} title={t('shareOky')}>
        <AppText>{t('shareCopy')}</AppText>
        <AppText selectable variant="label">
          {t('shareMessage')}
        </AppText>
      </Popup>
      <ComingSoon visible={popup === 'comingSoon'} onClose={closePopup} />
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  texts: { flex: 1 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
})

import { useNavigation } from '@react-navigation/native'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { useProfile } from '../../core/accounts/SessionContext'
import type { AvatarId, ProfileChanges, ThemeId } from '../../core/accounts/types'
import { useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { Card } from '../../ui/Card'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { space } from '../../ui/theme'
import { useSaveProfile } from './useSaveProfile'

type Props = {
  title: string
  text: string
  speaker?: AvatarId
  theme?: ThemeId
  /** Undefined when there is nothing to save */
  changes?: ProfileChanges
  children: ReactNode
}

/** A settings screen with a Save button. It stays open, and cannot be changed, while saving. */
export function SaveScreen({ title, text, speaker, theme, changes, children }: Props) {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { avatar } = useProfile()
  const { save, isSaving, hasFailed } = useSaveProfile()

  return (
    <ScreenLayout
      title={title}
      theme={theme}
      onBack={navigation.goBack}
      footer={
        <View style={styles.save}>
          <Button
            label={t('save')}
            disabled={!changes}
            onPress={() => (changes ? save(changes) : undefined)}
          />
        </View>
      }
    >
      <SpeechBubble text={text} speaker={speaker ?? avatar} />
      <View pointerEvents={isSaving ? 'none' : 'auto'} style={styles.answers}>
        {children}
      </View>
      {hasFailed && (
        <Card>
          <AppText variant="error" accessibilityLiveRegion="polite">
            {t('somethingWentWrong')}
          </AppText>
        </Card>
      )}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  answers: { gap: space.l },
  save: { flex: 1, alignItems: 'center' },
})

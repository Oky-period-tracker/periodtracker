import { useNavigation } from '@react-navigation/native'
import { Image } from 'expo-image'
import { StyleSheet } from 'react-native'

import type { ThemeId } from '../../core/accounts/types'
import { type TextKey, useI18n } from '../../i18n/I18nProvider'
import { backgrounds } from '../../ui/Background'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'
import { Tile, TileGrid } from './Tile'

const themes: { id: ThemeId; name: TextKey }[] = [
  { id: 'village', name: 'themeVillage' },
  { id: 'hills', name: 'themeHills' },
  { id: 'mosaic', name: 'themeMosaic' },
  { id: 'desert', name: 'themeDesert' },
]

export function ChooseThemeScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()

  return (
    <ScreenLayout
      theme={draft.theme}
      footer={
        <StepButtons
          canContinue={draft.theme !== undefined}
          onContinue={() => navigation.navigate('AboutYou')}
        />
      }
    >
      <SpeechBubble title={t('themeTitle')} text={t('themeText')} />
      <TileGrid>
        {themes.map(({ id, name }) => (
          <Tile
            key={id}
            label={t(name)}
            selected={draft.theme === id}
            onPress={() => update({ theme: id })}
            width="48%"
            height={140}
          >
            <Image
              source={backgrounds[id]}
              contentFit="cover"
              contentPosition="bottom"
              style={styles.preview}
            />
          </Tile>
        ))}
      </TileGrid>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 92, borderRadius: 24 },
})

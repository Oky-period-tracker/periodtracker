import { useNavigation } from '@react-navigation/native'
import { useState } from 'react'

import { useI18n } from '../../i18n/I18nProvider'
import { Avatar, Figure } from '../../ui/Avatar'
import { avatars } from '../../ui/avatars'
import { ComingSoon } from '../../ui/ComingSoon'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { useSignUp } from './SignUpContext'
import { StepButtons } from './StepButtons'
import { Tile, TileGrid } from './Tile'

export function ChooseAvatarScreen() {
  const { t } = useI18n()
  const navigation = useNavigation()
  const { draft, update } = useSignUp()
  const [isComingSoonOpen, setIsComingSoonOpen] = useState(false)

  return (
    <ScreenLayout
      footer={
        <StepButtons
          canContinue={draft.avatar !== undefined}
          onContinue={() => navigation.navigate('ChooseTheme')}
        />
      }
    >
      <SpeechBubble title={t('avatarTitle')} text={t('avatarText')} />
      <TileGrid>
        {avatars.map(({ id, name }) => (
          <Tile
            key={id}
            label={name}
            selected={draft.avatar === id}
            onPress={() => update({ avatar: id })}
            width="31%"
            height={104}
          >
            <Avatar id={id} size={56} />
          </Tile>
        ))}
        <Tile
          label={t('makeYourOwn')}
          onPress={() => setIsComingSoonOpen(true)}
          width="31%"
          height={104}
        >
          <Figure size={44} />
        </Tile>
      </TileGrid>
      <ComingSoon visible={isComingSoonOpen} onClose={() => setIsComingSoonOpen(false)} />
    </ScreenLayout>
  )
}

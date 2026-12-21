import { StyleSheet, View } from 'react-native'

import type { AvatarId } from '../core/accounts/types'
import { AppText } from './AppText'
import { Avatar } from './Avatar'
import { OkyFace } from './OkyFace'
import { colors, radius, space } from './theme'

type Props = { title?: string; text: string; speaker?: AvatarId }

/** Words said by a friend, or by Oky without a speaker. */
export function SpeechBubble({ title, text, speaker }: Props) {
  return (
    <View style={styles.row}>
      {speaker ? <Avatar id={speaker} size={SPEAKER_SIZE} /> : <OkyFace size={SPEAKER_SIZE} />}
      <View style={styles.bubble}>
        <View style={styles.spike} />
        {title && (
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
        )}
        <AppText>{text}</AppText>
      </View>
    </View>
  )
}

const SPEAKER_SIZE = 48

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.l },
  bubble: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.bubble,
    padding: space.l,
    gap: space.xs,
  },
  spike: {
    position: 'absolute',
    left: -7,
    top: '50%',
    width: 16,
    height: 16,
    backgroundColor: colors.surface,
    transform: [{ rotate: '45deg' }],
  },
})

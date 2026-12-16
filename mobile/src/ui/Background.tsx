import { Image } from 'expo-image'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import type { ThemeId } from '../core/accounts/types'
import { colors } from './theme'

/** The picture of each background. */
export const backgrounds = {
  village: require('../../assets/backgrounds/village.png'),
  hills: require('../../assets/backgrounds/hills.png'),
  mosaic: require('../../assets/backgrounds/mosaic.png'),
  desert: require('../../assets/backgrounds/desert.png'),
} as const

/** Fills the screen with a background, behind its content. */
export function Background({ theme, children }: { theme: ThemeId; children: ReactNode }) {
  return (
    <View style={styles.background}>
      <Image source={backgrounds[theme]} contentFit="cover" style={StyleSheet.absoluteFill} />
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  background: { flex: 1, backgroundColor: colors.sand },
})

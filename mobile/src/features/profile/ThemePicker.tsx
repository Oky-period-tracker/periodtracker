import { Image } from 'expo-image'
import { StyleSheet } from 'react-native'

import type { ThemeId } from '../../core/accounts/types'
import { type TextKey, useI18n } from '../../i18n/I18nProvider'
import { backgrounds } from '../../ui/Background'
import { Tile, TileGrid } from './Tile'

/** The text that names each background. */
export const themeNames: Record<ThemeId, TextKey> = {
  village: 'themeVillage',
  hills: 'themeHills',
  mosaic: 'themeMosaic',
  desert: 'themeDesert',
}

type Props = { value?: ThemeId; onChange(theme: ThemeId): void }

/** The backgrounds to choose from, for the sign-up and for "My background". */
export function ThemePicker({ value, onChange }: Props) {
  const { t } = useI18n()

  return (
    <TileGrid>
      {(Object.keys(themeNames) as ThemeId[]).map((id) => (
        <Tile
          key={id}
          label={t(themeNames[id])}
          selected={value === id}
          onPress={() => onChange(id)}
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
  )
}

const styles = StyleSheet.create({
  preview: { width: '100%', height: 92, borderRadius: 24 },
})

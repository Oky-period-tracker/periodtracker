import { Image } from 'expo-image'
import { useState } from 'react'
import { Linking, StyleSheet } from 'react-native'

import { splitText } from '../../core/articles/articles'
import { AppText } from '../../ui/AppText'
import { colors, radius } from '../../ui/theme'

/** The text of an article, with its links and pictures. */
export function ArticleText({ text }: { text: string }) {
  return splitText(text).map(({ type, value }, index) => {
    if (type === 'image') {
      return <Picture key={index} url={value} />
    }
    if (type === 'link') {
      return (
        <AppText
          key={index}
          accessibilityRole="link"
          onPress={() => void Linking.openURL(value).catch(() => {})}
          style={styles.link}
        >
          {value}
        </AppText>
      )
    }
    return (
      <AppText key={index} selectable>
        {value}
      </AppText>
    )
  })
}

/** A picture as wide as the card. Its height is known once it is loaded. */
function Picture({ url }: { url: string }) {
  const [aspectRatio, setAspectRatio] = useState(16 / 9)

  return (
    <Image
      source={url}
      contentFit="contain"
      onLoad={({ source }) => {
        if (source.width && source.height) {
          setAspectRatio(source.width / source.height)
        }
      }}
      style={[styles.picture, { aspectRatio }]}
    />
  )
}

const styles = StyleSheet.create({
  link: { color: colors.link, textDecorationLine: 'underline' },
  picture: { width: '100%', borderRadius: radius.field },
})

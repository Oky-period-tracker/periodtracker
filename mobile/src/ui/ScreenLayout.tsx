import { type ReactNode, useContext, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import type { ThemeId } from '../core/accounts/types'
import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { Background } from './Background'
import { ComingSoon } from './ComingSoon'
import { Icon } from './icons'
import { LayoutContext } from './LayoutContext'
import { colors, MAX_CONTENT_WIDTH, MIN_TOUCH, radius, space } from './theme'

type Props = {
  theme?: ThemeId
  title?: string
  onBack?(): void
  footer?: ReactNode
  /** For content that reacts to swipes: it scrolls only when the screen is too small for it */
  fitsScreen?: boolean
  children: ReactNode
}

/**
 * What all screens share: the background, the title, Back, Help, and content that scrolls
 * above the keyboard.
 */
export function ScreenLayout({
  theme,
  title,
  onBack,
  footer,
  fitsScreen = false,
  children,
}: Props) {
  const { t } = useI18n()
  const layout = useContext(LayoutContext)
  // Between Back and Help, a small phone has no room for a long word
  const isNarrow = useWindowDimensions().width < 360
  const [room, setRoom] = useState(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [isHelpOpen, setIsHelpOpen] = useState(false)

  const heading = title && (
    <AppText variant="header" accessibilityRole="header">
      {title}
    </AppText>
  )

  return (
    <Background theme={theme ?? layout.theme}>
      <SafeAreaView
        style={styles.fill}
        edges={layout.hasTabBar ? ['top', 'left', 'right'] : undefined}
      >
        <View style={styles.header}>
          {onBack && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('back')}
              onPress={onBack}
              style={styles.back}
            >
              <View style={styles.backCircle}>
                <Icon name="back" color={colors.onDark} />
              </View>
              <AppText variant="label" style={styles.backText}>
                {t('back')}
              </AppText>
            </Pressable>
          )}
          <View style={styles.title}>{!isNarrow && heading}</View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('help')}
            onPress={() => setIsHelpOpen(true)}
            style={styles.help}
          >
            <Icon name="help" color={colors.onDark} />
            <AppText variant="label" style={styles.helpText}>
              {t('help')}
            </AppText>
          </Pressable>
        </View>

        {/* iOS scrolls to the focused field by itself. Android needs the space under the keyboard. */}
        <KeyboardAvoidingView
          style={styles.fill}
          behavior="padding"
          enabled={Platform.OS === 'android'}
        >
          <ScrollView
            automaticallyAdjustKeyboardInsets
            keyboardShouldPersistTaps="handled"
            scrollEnabled={!fitsScreen || contentHeight > room + 1}
            onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.height)}
            onContentSizeChange={(_, height) => setContentHeight(height)}
            contentContainerStyle={styles.content}
          >
            {isNarrow && heading}
            {children}
            {footer && <View style={styles.footer}>{footer}</View>}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <ComingSoon visible={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </Background>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.m,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
  },
  back: { alignItems: 'center' },
  backCircle: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.back,
  },
  backText: { color: colors.backText },
  title: { flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center' },
  help: {
    minHeight: MIN_TOUCH,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingHorizontal: space.l,
    borderRadius: radius.pill,
    backgroundColor: colors.help,
  },
  helpText: { color: colors.onDark },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: space.l,
    gap: space.l,
  },
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: space.m,
    paddingBottom: space.l,
  },
})

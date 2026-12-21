import type { ReactNode } from 'react'
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { useI18n } from '../i18n/I18nProvider'
import { AppText } from './AppText'
import { Icon } from './icons'
import { colors, MIN_TOUCH, radius, space } from './theme'

type Props = {
  visible: boolean
  onClose(): void
  title: string
  /** For a popup with a text field: the keyboard covers the bottom */
  atTop?: boolean
  /** False when the content is a list, which scrolls by itself */
  scrolls?: boolean
  children: ReactNode
}

/** A window over the screen, with a title and a button to close it. */
export function Popup({ visible, onClose, title, atTop = false, scrolls = true, children }: Props) {
  const { t } = useI18n()

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <SafeAreaView style={[styles.area, atTop && styles.atTop]}>
          <View style={styles.panel} accessibilityViewIsModal>
            <View style={styles.header}>
              <AppText variant="title" style={styles.title} accessibilityRole="header">
                {title}
              </AppText>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('close')}
                onPress={onClose}
                style={styles.close}
              >
                <Icon name="close" size={20} color={colors.onDark} />
              </Pressable>
            </View>
            {scrolls ? (
              <ScrollView
                keyboardShouldPersistTaps="handled"
                style={styles.scroll}
                contentContainerStyle={styles.content}
              >
                {children}
              </ScrollView>
            ) : (
              children
            )}
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.backdrop },
  area: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: space.l,
  },
  atTop: { justifyContent: 'flex-start' },
  panel: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    padding: space.l,
    gap: space.m,
    borderRadius: radius.card,
    backgroundColor: colors.surface,
  },
  scroll: { flexGrow: 0, flexShrink: 1 },
  content: { gap: space.m },
  header: { flexDirection: 'row', alignItems: 'center', gap: space.m },
  title: { flex: 1 },
  close: {
    width: MIN_TOUCH,
    height: MIN_TOUCH,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.back,
  },
})

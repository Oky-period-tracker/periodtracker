import React from 'react'
import { Modal, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native'
import FontAwesome from '@expo/vector-icons/FontAwesome'
import { CalendarDay, CalendarDayMarking } from './CalendarDay'
import { Text } from './Text'
import { LEARN_MORE_ARTICLE_IDS } from '../config/learnMore'
import { useAccessibilityLabel } from '../hooks/useAccessibilityLabel'
import { useColor } from '../hooks/useColor'
import { useOpenArticle } from '../hooks/useOpenArticle'
import { LegendRows } from '../screens/CalendarScreen/CalendarLegend'
import { PredictionMessage } from '../screens/CalendarScreen/PredictionMessage'

const ACTION_COLOR = '#2B5F8A'
const SCREENS = 3
const LEGEND_KEYS = [
  'calendar_legend_confirmed',
  'calendar_legend_likely_start',
  'calendar_legend_possible_period',
  'calendar_legend_ovulation',
  'calendar_legend_today',
]
const possible: CalendarDayMarking = { kinds: ['possiblePeriod'] }
const EXAMPLE_DAYS: Array<[number, CalendarDayMarking]> = [
  [29, possible],
  [30, possible],
  [31, { kinds: ['likelyStart'] }],
  [1, possible],
  [2, possible],
]

// What changed in the predictions, in three screens: shown once on Home to accounts older than
// the update, and from the info button on the calendar.
export const PredictionUpdateModal = ({
  visible,
  onClose,
}: {
  visible: boolean
  onClose: () => void
}) => {
  const { backgroundColor, modalBackdropColor, calendar: c } = useColor()
  const getAccessibilityLabel = useAccessibilityLabel()
  const openPredictions = useOpenArticle(LEARN_MORE_ARTICLE_IDS.predictions)
  const openPaused = useOpenArticle(LEARN_MORE_ARTICLE_IDS.paused)
  const [screen, setScreen] = React.useState(0)

  React.useEffect(() => {
    if (visible) setScreen(0)
  }, [visible])

  const isLast = screen === SCREENS - 1
  const openArticle = [openPredictions, null, openPaused][screen]
  const title = { color: c.messageTitle }
  const body = { color: c.messageBody }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
      supportedOrientations={['portrait', 'landscape']}
    >
      <View style={[styles.backdrop, { backgroundColor: modalBackdropColor }]}>
        <View style={[styles.card, { backgroundColor }]}>
          <View style={styles.top}>
            <View style={styles.dots}>
              {Array.from({ length: SCREENS }, (_, i) => (
                <View key={i} style={[styles.dot, i === screen && styles.dotActive]} />
              ))}
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.close, { backgroundColor: c.messageBackground }]}
              accessibilityRole="button"
              accessibilityLabel={getAccessibilityLabel('close')}
            >
              <FontAwesome name="close" size={18} color={c.messageTitle} />
            </TouchableOpacity>
          </View>

          {/* Scrolls on small phones and with long translations; the buttons stay in view */}
          <ScrollView key={screen} style={styles.scroll}>
            {screen === 0 && (
              <>
                <View
                  style={[styles.example, { backgroundColor: c.messageBackground }]}
                  pointerEvents="none"
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  {EXAMPLE_DAYS.map(([day, marking]) => (
                    <CalendarDay key={day} date={{ dateString: `${day}`, day }} marking={marking} />
                  ))}
                </View>
                <Text style={[styles.title, title]}>prediction_update_title</Text>
                <Text style={[styles.body, body]}>prediction_update_body</Text>
              </>
            )}
            {screen === 1 && (
              <>
                <Text style={[styles.title, title]}>prediction_update_colors_title</Text>
                <LegendRows keys={LEGEND_KEYS} />
              </>
            )}
            {screen === 2 && (
              <>
                <Text style={[styles.title, title]}>prediction_update_paused_title</Text>
                <Text style={[styles.body, body]}>prediction_update_paused_intro</Text>
                <PredictionMessage status={{ kind: 'paused' }} />
                <Text style={[styles.body, styles.outro, body]}>prediction_update_paused_outro</Text>
              </>
            )}
          </ScrollView>

          <TouchableOpacity
            style={styles.action}
            onPress={isLast ? onClose : () => setScreen(screen + 1)}
            accessibilityRole="button"
          >
            <Text style={styles.actionText}>
              {isLast ? 'prediction_update_got_it' : 'prediction_update_next'}
            </Text>
          </TouchableOpacity>
          {openArticle && (
            <TouchableOpacity
              style={styles.learnMore}
              onPress={() => {
                onClose()
                openArticle()
              }}
              accessibilityRole="link"
            >
              <Text style={[styles.learnMoreText, { color: c.ovulationText }]}>
                prediction_update_learn_more
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, maxHeight: '90%', borderRadius: 28, padding: 24 },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  dots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D3D8E0' },
  dotActive: { width: 22, backgroundColor: ACTION_COLOR },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flexGrow: 0 },
  example: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    borderRadius: 18,
    paddingVertical: 14,
    marginBottom: 20,
  },
  title: { fontSize: 24, fontWeight: '800', lineHeight: 30, marginBottom: 14 },
  body: { fontSize: 17, lineHeight: 26 },
  outro: { marginTop: 16 },
  action: {
    marginTop: 22,
    minHeight: 52,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: ACTION_COLOR,
  },
  actionText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  learnMore: { alignSelf: 'center', padding: 12, marginTop: 4 },
  learnMoreText: { fontSize: 16, fontWeight: '700', textDecorationLine: 'underline' },
})

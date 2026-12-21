import { StyleSheet, View } from 'react-native'

import type { NextPeriod } from '../../core/periods/prediction'
import { shortDay, shortWeekday } from '../../i18n/formatDay'
import { useI18n } from '../../i18n/I18nProvider'
import { AppText } from '../../ui/AppText'
import { DropIcon, Icon } from '../../ui/icons'
import { colors, fonts, space } from '../../ui/theme'

const reasons = {
  unknown: 'nextPeriodUnknown',
  paused: 'nextPeriodPaused',
  off: 'nextPeriodOff',
} as const

/** The room next to the centre bubble does not grow with the text */
const MAX_FONT_SCALE = 1.1

/** When the next period could start, or why the app does not say it. */
export function NextPeriodCard({ next }: { next: NextPeriod }) {
  const { t, language } = useI18n()

  // TODO: open the details of the next period when the card is pressed
  return (
    <View accessible style={styles.card}>
      <View style={styles.row}>
        <DropIcon />
        <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
          {t('nextPeriod')}
        </AppText>
      </View>
      {next.kind === 'shown' && (
        <View style={styles.row}>
          <AppText maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.date}>
            {shortWeekday(next.likely, language)}
          </AppText>
          <Icon name="chevron-right" size={16} color={colors.period} />
        </View>
      )}
      <AppText variant="small" maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {next.kind === 'shown'
          ? t('nextPeriodRange', {
              from: shortDay(next.from, language),
              to: shortDay(next.to, language),
            })
          : t(reasons[next.kind])}
      </AppText>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    width: 136,
    gap: 2,
    paddingTop: 10,
    paddingBottom: space.m,
    paddingHorizontal: space.m,
    borderRadius: 18,
    backgroundColor: colors.surface,
    boxShadow: '0px 4px 12px 0px #0E4F7E1A, 0px 3px 0px 0px #00000014',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  label: {
    flex: 1,
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.period,
  },
  date: { flex: 1, fontFamily: fonts.tabSelected, fontSize: 18, lineHeight: 22 },
})

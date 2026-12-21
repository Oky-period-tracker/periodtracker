import { useEffect, useMemo, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { useProfile } from '../../core/accounts/SessionContext'
import { NO_HISTORY, type PeriodHistory } from '../../core/periods/history'
import { predict } from '../../core/periods/prediction'
import { useI18n } from '../../i18n/I18nProvider'
import { ScreenLayout } from '../../ui/ScreenLayout'
import { SpeechBubble } from '../../ui/SpeechBubble'
import { space } from '../../ui/theme'
import { DayCurve } from './DayCurve'
import { NextPeriodCard } from './NextPeriodCard'
import { useToday } from './useToday'

/** "My space": the days as bubbles, and the next period. */
export function TrackerScreen() {
  const { t } = useI18n()
  const { name, avatar } = useProfile()
  const today = useToday()
  const history = usePeriodHistory()
  const prediction = useMemo(() => predict(history ?? NO_HISTORY, today), [history, today])

  return (
    <ScreenLayout title={t('tabSafeSpace')} fitsScreen>
      <SpeechBubble text={t('trackerHint', { name })} speaker={avatar} />
      <View style={styles.curve}>
        {/* At midnight, the curve starts again from the new day */}
        <DayCurve key={today} today={today} marks={prediction.days}>
          {history && <NextPeriodCard next={prediction.next} />}
        </DayCurve>
      </View>
    </ScreenLayout>
  )
}

/** Null until it is read from the phone. */
function usePeriodHistory() {
  const accounts = useAccounts()
  // A new profile object also tells that its periods changed
  const profile = useProfile()
  const [history, setHistory] = useState<PeriodHistory | null>(null)

  useEffect(() => {
    let isCurrent = true
    accounts
      .getPeriodHistory(profile.id)
      .catch(() => NO_HISTORY)
      .then((read) => isCurrent && setHistory(read))
    return () => {
      isCurrent = false
    }
  }, [accounts, profile])

  return history
}

const styles = StyleSheet.create({
  // To the sides of the screen, without the space around the other content
  curve: { flex: 1, marginHorizontal: -space.l, marginBottom: -space.l },
})

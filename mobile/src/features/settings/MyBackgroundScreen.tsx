import { useState } from 'react'

import { useProfile } from '../../core/accounts/SessionContext'
import { useI18n } from '../../i18n/I18nProvider'
import { ThemePicker } from '../profile/ThemePicker'
import { SaveScreen } from './SaveScreen'

/** Changes the background. The choice is shown at once, and kept only when saved. */
export function MyBackgroundScreen() {
  const { t } = useI18n()
  const profile = useProfile()
  const [theme, setTheme] = useState(profile.theme)

  return (
    <SaveScreen
      title={t('myBackground')}
      text={t('myBackgroundText')}
      theme={theme}
      changes={theme === profile.theme ? undefined : { theme }}
    >
      <ThemePicker value={theme} onChange={setTheme} />
    </SaveScreen>
  )
}

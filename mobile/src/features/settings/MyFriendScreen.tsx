import { useState } from 'react'

import { useProfile } from '../../core/accounts/SessionContext'
import { useI18n } from '../../i18n/I18nProvider'
import { AvatarPicker } from '../profile/AvatarPicker'
import { SaveScreen } from './SaveScreen'

/** Changes the avatar. */
export function MyFriendScreen() {
  const { t } = useI18n()
  const profile = useProfile()
  const [avatar, setAvatar] = useState(profile.avatar)

  return (
    <SaveScreen
      title={t('myFriend')}
      text={t('myFriendText')}
      speaker={avatar}
      changes={avatar === profile.avatar ? undefined : { avatar }}
    >
      <AvatarPicker value={avatar} onChange={setAvatar} />
    </SaveScreen>
  )
}

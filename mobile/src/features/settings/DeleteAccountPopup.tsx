import { useState } from 'react'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { useProfile } from '../../core/accounts/SessionContext'
import { type TextKey, useI18n } from '../../i18n/I18nProvider'
import { useLeave } from '../../navigation/startFrom'
import { AppText } from '../../ui/AppText'
import { Button } from '../../ui/Button'
import { PasswordField } from '../../ui/PasswordField'
import { Popup } from '../../ui/Popup'

/** Asks for the password: on a shared phone, someone else could press the button */
export function DeleteAccountPopup({ onClose }: { onClose(): void }) {
  const { t } = useI18n()
  const accounts = useAccounts()
  const { id } = useProfile()
  const leave = useLeave()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<TextKey>()
  const [isDeleting, setIsDeleting] = useState(false)

  const deleteAccount = async () => {
    setError(undefined)
    setIsDeleting(true)
    try {
      const result = await accounts.deleteAccount(id, password)
      if (result.ok) {
        leave('Welcome')
      } else {
        setError('wrongPassword')
      }
    } catch {
      setError('somethingWentWrong')
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Popup
      visible
      atTop
      onClose={() => {
        if (!isDeleting) {
          onClose()
        }
      }}
      title={t('deleteTitle')}
    >
      <AppText>{t('deleteText')}</AppText>
      <PasswordField
        label={t('yourPassword')}
        placeholder={t('passwordPlaceholder')}
        value={password}
        onChangeText={(value) => {
          setPassword(value)
          setError(undefined)
        }}
        error={error && t(error)}
      />
      <Button
        label={t('deleteYes')}
        variant="danger"
        disabled={!password.trim()}
        onPress={deleteAccount}
      />
      <Button label={t('deleteNo')} variant="calm" disabled={isDeleting} onPress={onClose} />
    </Popup>
  )
}

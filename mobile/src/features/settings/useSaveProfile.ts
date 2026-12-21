import { useNavigation, usePreventRemove } from '@react-navigation/native'
import { useEffect, useState } from 'react'
import { Keyboard } from 'react-native'

import { useAccounts } from '../../core/accounts/AccountServiceContext'
import { useProfile, useSession } from '../../core/accounts/SessionContext'
import type { ProfileChanges } from '../../core/accounts/types'

type Status = 'editing' | 'saving' | 'saved' | 'failed'

/** Saves the changes, then returns to the settings. When it fails, the screen keeps the answers. */
export function useSaveProfile() {
  const accounts = useAccounts()
  const navigation = useNavigation()
  const { id } = useProfile()
  const { update } = useSession()
  const [status, setStatus] = useState<Status>('editing')

  const save = async (changes: ProfileChanges) => {
    Keyboard.dismiss()
    setStatus('saving')
    try {
      update(await accounts.updateProfile(id, changes))
      setStatus('saved')
    } catch {
      setStatus('failed')
    }
  }

  // Leaving now would hide a failure
  usePreventRemove(status === 'saving', () => {})

  // Once the screen can be left again, and only if it is still open
  useEffect(() => {
    if (status === 'saved') {
      navigation.goBack()
    }
  }, [navigation, status])

  return { save, isSaving: status === 'saving', hasFailed: status === 'failed' }
}

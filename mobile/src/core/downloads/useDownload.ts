import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { type Language, useI18n } from '../../i18n/I18nProvider'
import type { DownloadService } from './types'

/** Something from the CMS, in the language of the app. */
export type Download<T> = {
  /** Undefined until there is something to show */
  content?: T
  hasFailed: boolean
  refresh(): void
  refreshIfOld(): void
}

type PerLanguage<T> = Partial<Record<Language, T>>

const CHECK_AGAIN_AFTER = 60 * 60 * 1000

/** Shows what is saved on the phone, then what the CMS has now. */
export function useDownload<T>(service: DownloadService<T>): Download<T> {
  const { language } = useI18n()
  const [contents, setContents] = useState<PerLanguage<T>>({})
  const [hasFailed, setHasFailed] = useState<PerLanguage<boolean>>({})
  const isRunning = useRef<PerLanguage<boolean>>({})
  const hasReadSaved = useRef<PerLanguage<boolean>>({})
  const checkedAt = useRef<PerLanguage<number>>({})

  const refresh = useCallback(async () => {
    if (isRunning.current[language]) {
      return
    }
    isRunning.current[language] = true
    setHasFailed((current) => ({ ...current, [language]: false }))
    const show = (found: T | null) =>
      found && setContents((current) => ({ ...current, [language]: found }))
    try {
      if (!hasReadSaved.current[language]) {
        show(await service.readSaved(language))
        hasReadSaved.current[language] = true
      }
      show(await service.download(language))
      checkedAt.current[language] = Date.now()
    } catch {
      setHasFailed((current) => ({ ...current, [language]: true }))
    } finally {
      isRunning.current[language] = false
    }
  }, [language, service])

  const refreshIfOld = useCallback(() => {
    if (Date.now() - (checkedAt.current[language] ?? 0) > CHECK_AGAIN_AFTER) {
      void refresh()
    }
  }, [language, refresh])

  useEffect(refreshIfOld, [refreshIfOld])

  return useMemo<Download<T>>(
    () => ({
      content: contents[language],
      hasFailed: hasFailed[language] ?? false,
      refresh: () => void refresh(),
      refreshIfOld,
    }),
    [contents, hasFailed, language, refresh, refreshIfOld],
  )
}

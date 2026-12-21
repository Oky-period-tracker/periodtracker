import { createContext, type ReactNode, useContext, useMemo } from 'react'

import type { LegalDocument, LegalPart, LegalServices } from '../../core/legal/types'
import { type Download, useDownload } from '../../core/downloads/useDownload'

const LegalContext = createContext<Record<LegalDocument, Download<LegalPart[]>> | null>(null)

/** Around the whole app: the texts are downloaded as soon as it opens, to be read offline later */
export function LegalProvider({
  services,
  children,
}: {
  services: LegalServices
  children: ReactNode
}) {
  const terms = useDownload(services.terms)
  const privacy = useDownload(services.privacy)
  const value = useMemo(() => ({ terms, privacy }), [terms, privacy])
  return <LegalContext.Provider value={value}>{children}</LegalContext.Provider>
}

/** One of the legal texts. */
export function useLegal(document: LegalDocument) {
  const legal = useContext(LegalContext)
  if (!legal) {
    throw new Error('useLegal must be used inside LegalProvider')
  }
  return legal[document]
}

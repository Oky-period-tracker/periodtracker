import type { DownloadService } from '../downloads/types'

/** A heading or a paragraph of a legal text. */
export type LegalPart = { isHeading: boolean; text: string }

/** The terms and conditions, and the privacy policy. */
export type LegalDocument = 'terms' | 'privacy'

/** Where the legal texts come from. Each country writes its own in the CMS. */
export type LegalServices = Record<LegalDocument, DownloadService<LegalPart[]>>

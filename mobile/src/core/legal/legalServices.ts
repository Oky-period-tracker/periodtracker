import { type CmsOptions, createDownloadService } from '../downloads/downloadService'
import type { LegalPart, LegalServices } from './types'

/** The legal texts of the CMS, saved on the phone. */
export const createLegalServices = (options: CmsOptions): LegalServices => ({
  terms: createDownloadService({
    ...options,
    path: 'terms-and-conditions',
    savedAs: 'terms-1',
    parse: parseLegal,
  }),
  privacy: createDownloadService({
    ...options,
    path: 'privacy-policy',
    savedAs: 'privacy-1',
    parse: parseLegal,
  }),
})

/** @throws When there is no text in the answer, so the one already on the phone stays. */
function parseLegal(answer: unknown): LegalPart[] {
  const parts = (Array.isArray(answer) ? answer : [])
    .filter((part) => typeof part?.content === 'string' && part.content.trim() !== '')
    .map(({ type, content }) => ({ isHeading: type === 'HEADING', text: content.trim() }))
  if (parts.length === 0) {
    throw new Error('The CMS has no such text')
  }
  return parts
}

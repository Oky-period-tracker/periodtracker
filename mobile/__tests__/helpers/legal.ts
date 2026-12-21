import type { LegalServices } from '../../src/core/legal/types'

/** The legal texts as the CMS gives them */
export const termsFromCms = [
  { type: 'HEADING', content: 'User agreement\n\n' },
  { type: 'CONTENT', content: 'Please read this carefully.' },
]
export const privacyFromCms = [
  { type: 'HEADING', content: 'Login information' },
  { type: 'CONTENT', content: 'We keep your name in secret writing.' },
]

export const sampleLegal: LegalServices = {
  terms: {
    readSaved: async () => null,
    download: async () => [
      { isHeading: true, text: 'User agreement' },
      { isHeading: false, text: 'Please read this carefully.' },
    ],
  },
  privacy: {
    readSaved: async () => null,
    download: async () => [{ isHeading: true, text: 'Login information' }],
  },
}

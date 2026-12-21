import { createLegalServices } from '../../src/core/legal/legalServices'
import { privacyFromCms, termsFromCms } from '../helpers/legal'

const setUp = (bodies: Record<string, unknown>) => {
  const saved = new Map<string, string>()
  const storage = {
    getItem: async (key: string) => saved.get(key) ?? null,
    setItem: async (key: string, value: string) => void saved.set(key, value),
  }
  const request = jest.fn(async (url: string) => ({
    status: 200,
    ok: true,
    headers: { get: () => 'v1' },
    json: async () => bodies[url],
  }))
  return { create: () => createLegalServices({ url: 'https://cms.test', storage, request }) }
}

test('both texts come from the CMS in the language, and can be read later without internet', async () => {
  const { create } = setUp({
    'https://cms.test/mobile/terms-and-conditions/fr': termsFromCms,
    'https://cms.test/mobile/privacy-policy/fr': privacyFromCms,
  })
  const terms = [
    { isHeading: true, text: 'User agreement' },
    { isHeading: false, text: 'Please read this carefully.' },
  ]
  expect(await create().terms.download('fr')).toEqual(terms)
  expect((await create().privacy.download('fr'))?.[0].text).toBe('Login information')

  // After closing the app
  expect(await create().terms.readSaved('fr')).toEqual(terms)
  expect((await create().privacy.readSaved('fr'))?.[0].text).toBe('Login information')
  expect(await create().terms.readSaved('en')).toBeNull()
})

test('what is not a text is left out', async () => {
  const { create } = setUp({
    'https://cms.test/mobile/terms-and-conditions/en': [
      null,
      { type: 'CONTENT' },
      { type: 'CONTENT', content: ' \n' },
      ...termsFromCms,
    ],
  })
  expect(await create().terms.download('en')).toHaveLength(2)
})

test.each([[[]], [{ error: 'x' }], [[{ type: 'CONTENT', content: '' }]]])(
  'without any text, it fails and keeps what is saved: %j',
  async (bad) => {
    const bodies: Record<string, unknown> = {
      'https://cms.test/mobile/terms-and-conditions/en': termsFromCms,
    }
    const { create } = setUp(bodies)
    await create().terms.download('en')
    bodies['https://cms.test/mobile/terms-and-conditions/en'] = bad
    await expect(create().terms.download('en')).rejects.toThrow()
    expect(await create().terms.readSaved('en')).toHaveLength(2)
  },
)

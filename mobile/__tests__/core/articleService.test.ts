import { createArticleService } from '../../src/core/articles/articleService'
import { item } from '../helpers/articles'

const answer = (status: number, body: unknown = null, etag: string | null = null) => ({
  status,
  ok: status >= 200 && status < 300,
  headers: { get: (name: string) => (name.toLowerCase() === 'etag' ? etag : null) },
  json: async () => body,
})

const setUp = () => {
  const saved = new Map<string, string>()
  const storage = {
    getItem: jest.fn(async (key: string) => saved.get(key) ?? null),
    setItem: jest.fn(async (key: string, value: string) => void saved.set(key, value)),
  }
  const request = jest.fn()
  const create = () => createArticleService({ url: 'https://cms.test', storage, request })
  return { saved, storage, request, create }
}

test('downloads the articles of the language, and saves them', async () => {
  const { request, create } = setUp()
  request.mockResolvedValue(answer(200, [item('a')], 'v1'))

  expect(await create().readSaved('fr')).toBeNull()
  expect(await create().download('fr')).toHaveLength(1)
  expect(request.mock.calls[0][0]).toBe('https://cms.test/mobile/articles/fr')

  // After closing the app
  expect(await create().readSaved('fr')).toHaveLength(1)
  expect(await create().readSaved('en')).toBeNull()
})

test('downloads again only what changed', async () => {
  const { request, create } = setUp()
  request.mockResolvedValueOnce(answer(200, [item('a')], 'v1')).mockResolvedValueOnce(answer(304))
  await create().download('en')

  const reopened = create()
  await reopened.readSaved('en')
  expect(await reopened.download('en')).toBeNull()
  expect(request.mock.calls[1][1].headers).toEqual({ 'If-None-Match': 'v1' })
})

test('an unreadable limit replaces a previously public article, also offline', async () => {
  const { request, create } = setUp()
  request
    .mockResolvedValueOnce(answer(200, [item('a')], 'v1'))
    .mockResolvedValueOnce(answer(200, [item('a', { ageRestrictionLevel: '16+' })], 'v2'))
  const service = create()
  expect(await service.download('en')).toHaveLength(1)
  expect(await service.download('en')).toEqual([])
  expect(await create().readSaved('en')).toEqual([])
})

test('downloads again after an older version saved unreadable limits as zero', async () => {
  const { saved, request, create } = setUp()
  saved.set('articles-2-en', JSON.stringify({ etag: 'v1', content: [{ minimumAge: 0 }] }))
  request.mockResolvedValue(answer(200, [item('a')], 'v1'))
  const service = create()
  expect(await service.readSaved('en')).toBeNull()
  expect(await service.download('en')).toHaveLength(1)
  expect(request.mock.calls[0][1].headers).toEqual({})
})

test.each([
  ['an error', answer(500)],
  ['an empty list', answer(200, [], 'v2')],
  ['something else', answer(200, { error: 'x' }, 'v2')],
])('%s does not replace the saved articles', async (_, bad) => {
  const { request, create } = setUp()
  request.mockResolvedValueOnce(answer(200, [item('a')], 'v1')).mockResolvedValueOnce(bad)
  const service = create()
  await service.download('en')

  await expect(service.download('en')).rejects.toThrow()
  expect(await create().readSaved('en')).toHaveLength(1)
})

test('unreadable saved articles are downloaded again in full', async () => {
  const { saved, request, create } = setUp()
  request.mockResolvedValue(answer(200, [item('a')], 'v1'))
  await create().download('en')
  saved.forEach((_, key) => saved.set(key, '{"etag":"v1","articles":'))

  const service = create()
  expect(await service.readSaved('en')).toBeNull()
  expect(await service.download('en')).toHaveLength(1)
  expect(request.mock.calls[1][1].headers).toEqual({})
})

test('a full phone can still read the articles', async () => {
  const { storage, request, create } = setUp()
  storage.setItem.mockRejectedValue(new Error('full'))
  request.mockResolvedValue(answer(200, [item('a')], 'v1'))
  expect(await create().download('en')).toHaveLength(1)
})

test('a connection that never answers is given up', async () => {
  const { storage } = setUp()
  const request = jest.fn(
    (_: string, { signal }: { signal: AbortSignal }) =>
      new Promise<never>((_resolve, reject) =>
        signal.addEventListener('abort', () => reject(new Error('aborted'))),
      ),
  )
  const service = createArticleService({ url: '', storage, request, timeout: 10 })
  await expect(service.download('en')).rejects.toThrow()
})

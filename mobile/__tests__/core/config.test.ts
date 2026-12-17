const load = (variables: Record<string, string | undefined>) => {
  let config: typeof import('../../src/config')
  jest.isolateModules(() => {
    Object.assign(process.env, variables)
    config = jest.requireActual('../../src/config')
  })
  return config!
}

const api = 'EXPO_PUBLIC_API_BASE_URL'
const cms = 'EXPO_PUBLIC_API_BASE_CMS_URL'

beforeEach(() => {
  delete process.env[api]
  delete process.env[cms]
})

test('the addresses come from the settings', () => {
  expect(load({ [api]: 'https://api.test', [cms]: 'https://cms.test' })).toEqual({
    API_URL: 'https://api.test',
    CMS_URL: 'https://cms.test',
  })
})

test.each([
  [api, { [cms]: 'https://cms.test' }],
  [cms, { [api]: 'https://api.test' }],
])('without %s, the error names it: no server is chosen silently', (name, others) => {
  expect(() => load(others)).toThrow(name)
})

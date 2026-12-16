import { getAddress } from '../src/navigation/Navigation'

const at = (name: string, params?: object) =>
  getAddress(
    { index: 1, routes: [{ name: 'Welcome' }, { name, params }] },
    { screens: { Welcome: '', Legal: 'legal/:document' } },
  )

// A phone or computer is often shared, and the browser keeps the addresses
test('nothing about the person is in the address', () => {
  expect(at('ProfilePassword', { profile: { name: 'Amina' } })).toBe('/ProfilePassword')
})

test('a page with its own address keeps it', () => {
  expect(at('Legal', { document: 'privacy' })).toBe('/legal/privacy')
})

test('inside the tabs, the address is the name of the open screen', () => {
  const main = (state?: object) =>
    getAddress(
      { index: 0, routes: [{ name: 'Main', state, params: { name: 'Amina' } }] } as Parameters<
        typeof getAddress
      >[0],
      { screens: {} },
    )
  expect(main()).toBe('/Feed')
  expect(
    main({ index: 2, routes: [{ name: 'Feed' }, { name: 'Encyclopedia' }, { name: 'SafeSpace' }] }),
  ).toBe('/SafeSpace')
  expect(
    main({
      index: 1,
      routes: [
        { name: 'Feed' },
        {
          name: 'Settings',
          state: { index: 1, routes: [{ name: 'SettingsHome' }, { name: 'MyProfile' }] },
        },
      ],
    }),
  ).toBe('/MyProfile')
})

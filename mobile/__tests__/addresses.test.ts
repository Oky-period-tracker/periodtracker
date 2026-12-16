import { getAddress } from '../src/navigation/Navigation'

const at = (name: string, params?: object) =>
  getAddress(
    { index: 1, routes: [{ name: 'Welcome' }, { name, params }] },
    { screens: { Welcome: '', Legal: 'legal/:document' } },
  )

// A phone or computer is often shared, and the browser keeps the addresses
test('nothing about the person is in the address', () => {
  expect(at('Feed', { name: 'Amina', theme: 'hills' })).toBe('/Feed')
  expect(at('ProfilePassword', { profile: { name: 'Amina' } })).toBe('/ProfilePassword')
})

test('a page with its own address keeps it', () => {
  expect(at('Legal', { document: 'privacy' })).toBe('/legal/privacy')
})

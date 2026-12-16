import { dateOfBirthFromAge, normaliseName, normalisePassword } from '../../src/core/accounts/rules'

test('the date of birth is today minus the age', () => {
  expect(dateOfBirthFromAge(14, new Date(2026, 11, 16))).toBe('2012-12-16')
})

test('on 29 February, the date of birth exists and gives exactly the chosen age', () => {
  expect(dateOfBirthFromAge(15, new Date(2028, 1, 29))).toBe('2013-02-28')
  expect(dateOfBirthFromAge(16, new Date(2028, 1, 29))).toBe('2012-02-29')
})

test('passwords ignore capitals and surrounding spaces, as in version 8', () => {
  expect(normalisePassword('  SeCret ')).toBe('secret')
})

test('names are compared without capitals and surrounding spaces', () => {
  expect(normaliseName(' ARI ')).toBe(normaliseName('ari'))
})

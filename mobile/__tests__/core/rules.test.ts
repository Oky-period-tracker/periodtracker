import {
  ageFromDateOfBirth,
  dateOfBirthFromAge,
  normaliseName,
  normalisePassword,
  OLDER_THAN_35,
} from '../../src/core/accounts/rules'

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

test.each([
  ['2012-12-16', 14], // birthday today
  ['2012-12-17', 13], // birthday tomorrow
  ['2012-01-31', 14],
  ['2012-02-29', 14],
  ['1960-05-01', OLDER_THAN_35],
])('someone born on %s is %i years old', (dateOfBirth, age) => {
  expect(ageFromDateOfBirth(dateOfBirth, new Date(2026, 11, 16))).toBe(age)
})

test.each(['', '2000', 'unknown', '2001-02-29', '2000-13-01', '2026-12-17'])(
  'the age is unknown for an invalid or future birth date %j',
  (dateOfBirth) => {
    expect(ageFromDateOfBirth(dateOfBirth, new Date(2026, 11, 16))).toBeUndefined()
  },
)

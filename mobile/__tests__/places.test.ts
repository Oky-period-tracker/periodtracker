import { countryOptions, provinceOptions } from '../src/data/places'

test('countries are sorted by name', () => {
  const labels = countryOptions('en').map(({ label }) => label)
  expect(labels).toContain('Morocco')
  expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b)))
})

test('provinces are those of the country, then Other', () => {
  const provinces = provinceOptions('MA', 'en')
  expect(provinces).toHaveLength(93)
  expect(provinces.at(-1)).toEqual({ value: '0', label: 'Other' })
})

test('a country without provinces only has Other', () => {
  expect(provinceOptions('XX', 'fr')).toEqual([{ value: '0', label: 'Autre' }])
})

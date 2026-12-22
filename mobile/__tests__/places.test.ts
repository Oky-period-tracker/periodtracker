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

test('Turkish place names preserve the existing country and province identifiers', () => {
  const countries = countryOptions('tr')
  expect(countries).toContainEqual({ value: 'TR', label: 'Türkiye' })
  expect(countries.every(({ label }) => label.trim())).toBe(true)
  const provinces = provinceOptions('TR', 'tr')
  expect(provinces).toHaveLength(82)
  expect(provinces).toContainEqual({ value: '4156', label: 'Bingöl' })
  expect(provinces.at(-1)).toEqual({ value: '0', label: 'Diğer' })
  const labels = provinces.slice(0, -1).map(({ label }) => label)
  expect(labels).toEqual([...labels].sort(new Intl.Collator('tr').compare))
  expect(provinceOptions('MA', 'tr').slice(0, -1)).toContainEqual(provinceOptions('MA', 'en')[0])
})

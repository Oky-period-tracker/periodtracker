import { render, screen, userEvent } from '@testing-library/react-native'
import { getLocales } from 'expo-localization'
import { Text } from 'react-native'

import en from '../src/i18n/en.json'
import fr from '../src/i18n/fr.json'
import { I18nProvider, useI18n } from '../src/i18n/I18nProvider'
import tr from '../src/i18n/tr.json'

jest.mock('expo-localization', () => ({ getLocales: jest.fn() }))

const phoneLanguage = (languageCode: string) =>
  jest
    .mocked(getLocales)
    .mockReturnValue([{ languageCode }] as unknown as ReturnType<typeof getLocales>)

function Probe() {
  const { t, setLanguage } = useI18n()
  return (
    <>
      <Text>{t('letsBegin')}</Text>
      <Text>{t('ageOption', { age: '14' })}</Text>
      <Text onPress={() => setLanguage('fr')}>to French</Text>
    </>
  )
}

const renderProbe = () =>
  render(
    <I18nProvider>
      <Probe />
    </I18nProvider>,
  )

const placeholders = (text: string) => (text.match(/{\w+}/g) ?? []).sort()

test('all languages have the same texts', () => {
  expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort())
  expect(Object.keys(tr).sort()).toEqual(Object.keys(en).sort())
})

test.each(Object.keys(en) as (keyof typeof en)[])('%s is translated', (key) => {
  expect(en[key].trim()).not.toBe('')
  for (const texts of [fr, tr]) {
    expect(texts[key].trim()).not.toBe('')
    expect(placeholders(texts[key])).toEqual(placeholders(en[key]))
  }
})

test('starts in the language of the phone', async () => {
  phoneLanguage('fr')
  await renderProbe()
  expect(screen.getByText(fr.letsBegin)).toBeTruthy()
})

test('uses Turkish on a Turkish phone and puts the age before the label', async () => {
  phoneLanguage('tr')
  await renderProbe()
  expect(screen.getByText('Başlayalım')).toBeTruthy()
  expect(screen.getByText('14 yaşındayım')).toBeTruthy()
})

test('starts in English when the language of the phone is not available', async () => {
  phoneLanguage('mn')
  await renderProbe()
  expect(screen.getByText(en.letsBegin)).toBeTruthy()
})

test('changes language', async () => {
  phoneLanguage('en')
  await renderProbe()
  await userEvent.press(screen.getByText('to French'))
  expect(screen.getByText(fr.letsBegin)).toBeTruthy()
})

test('puts values in a text', async () => {
  phoneLanguage('en')
  await renderProbe()
  expect(screen.getByText('I am 14 years old')).toBeTruthy()
})

test('French punctuation never starts a line', () => {
  // "!", "?", ":" and ";" follow a non-breaking space
  expect(Object.values(fr).filter((text) => / [!?:;]/.test(text))).toEqual([])
})

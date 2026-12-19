import { screen, userEvent } from '@testing-library/react-native'

import { sampleLegal } from '../helpers/legal'
import { choose, heading, press, renderApp } from '../helpers/renderApp'

const offline = async () => {
  throw new Error('No internet')
}

test('without internet the first time, it says so and can try again', async () => {
  const download = jest.fn(sampleLegal.terms.download)
  download.mockImplementationOnce(offline).mockImplementationOnce(offline)
  await renderApp({ legal: { ...sampleLegal, terms: { ...sampleLegal.terms, download } } })
  await press("Let's begin")
  await userEvent.press(await screen.findByRole('link', { name: 'Terms and Conditions' }))
  expect(await screen.findByText(/can't show this text right now/)).toBeTruthy()

  await press('Try again')
  expect(await heading('User agreement')).toBeTruthy()
})

test('without internet later, the saved text stays', async () => {
  const readSaved = async () => [{ isHeading: true, text: 'Saved before' }]
  await renderApp({ legal: { ...sampleLegal, terms: { readSaved, download: offline } } })
  await press("Let's begin")
  await userEvent.press(await screen.findByRole('link', { name: 'Terms and Conditions' }))
  expect(await heading('Saved before')).toBeTruthy()
  expect(screen.queryByText(/can't show this text/)).toBeNull()
})

test('a missing Turkish privacy policy can be retried without showing another language', async () => {
  const download = jest.fn(async (language: string) => {
    if (language === 'tr') throw new Error('No Turkish text')
    return [{ isHeading: true, text: 'English privacy policy' }]
  })
  await renderApp({ legal: { ...sampleLegal, privacy: { ...sampleLegal.privacy, download } } })
  await press('Language')
  await choose('Türkçe')
  await press('Confirm')
  await press('Başlayalım')
  await userEvent.press(await screen.findByRole('link', { name: 'Gizlilik politikası' }))
  expect(await screen.findByText(/Bu metni şu anda/)).toBeTruthy()
  expect(screen.queryByText('English privacy policy')).toBeNull()
  download.mockResolvedValue([{ isHeading: true, text: 'Giriş bilgileri' }])
  await press('Tekrar dene')
  expect(await heading('Giriş bilgileri')).toBeTruthy()
  expect(download).toHaveBeenLastCalledWith('tr')
})

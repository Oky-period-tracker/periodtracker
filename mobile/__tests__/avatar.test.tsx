import { render, screen } from '@testing-library/react-native'
import { Image } from 'expo-image'

import { Avatar } from '../src/ui/Avatar'

jest.mock('@oky/pack/avatarPictures', () => ({ ari: 7 }))
jest.mock('expo-image', () => ({ Image: jest.fn(() => null) }))

const shownPicture = () => jest.mocked(Image as unknown as jest.Mock).mock.calls[0]?.[0]

beforeEach(() => jest.clearAllMocks())

test('an avatar shows its picture, whole', async () => {
  await render(<Avatar id="ari" size={48} />)
  expect(shownPicture()).toMatchObject({
    source: 7,
    contentFit: 'contain',
    style: { width: 48, height: 48 },
  })
  expect(screen.toJSON()).toBeNull()
})

test('an avatar without a picture shows a figure', async () => {
  await render(<Avatar id="nur" size={48} />)
  expect(shownPicture()).toBeUndefined()
  expect(screen.toJSON()).not.toBeNull()
})

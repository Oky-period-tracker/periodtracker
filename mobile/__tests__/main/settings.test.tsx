import { act, fireEvent, screen, userEvent } from '@testing-library/react-native'
import { BackHandler, Share } from 'react-native'

import { dateOfBirthFromAge } from '../../src/core/accounts/rules'
import { button, choose, heading, pick, press, renderAsAri, tab, type } from '../helpers/renderApp'

const openSettings = async () => {
  const accounts = await renderAsAri()
  await tab('Settings')
  await heading('Settings')
  return accounts
}

const ERROR = 'Something went wrong. Please try again.'

describe('My profile', () => {
  const openProfile = async () => {
    const accounts = await openSettings()
    await press('Ari, Saved online · Edit my profile')
    await heading('My profile')
    await screen.findByDisplayValue('Ari')
    return accounts
  }

  test('shows the current answers, the province included, and saves only changes', async () => {
    const accounts = await openProfile()
    expect(button('How old are you?: I am 14 years old')).toBeTruthy()
    expect(button('Which country do you live in?: Morocco')).toBeTruthy()
    expect(button('Which province do you live in?: Other')).toBeTruthy()
    expect(button('Save')).toBeDisabled()
    const before = await accounts.getDetails('demo-1')

    await type('What should we call you?', 'Arianna')
    await press('Save')

    expect(await heading('Settings')).toBeTruthy()
    expect(button('Arianna, Saved online · Edit my profile')).toBeTruthy()
    expect(await accounts.getDetails('demo-1')).toEqual(before) // the date of birth too
    await tab('Feed')
    expect(await heading('Welcome, Arianna!')).toBeTruthy()
  })

  test('a new age changes the date of birth', async () => {
    const accounts = await openProfile()
    await pick('How old are you?', 'I am 20 years old')
    await press('Save')
    await heading('Settings')

    expect(await accounts.getDetails('demo-1')).toMatchObject({
      dateOfBirth: dateOfBirthFromAge(20, new Date()),
    })
  })

  test('refuses a short nickname, or the one of another profile, but not its own', async () => {
    await openProfile()
    await type('What should we call you?', 'nadia')
    expect(await screen.findByText('This nickname is already used on this phone.')).toBeTruthy()
    expect(button('Save')).toBeDisabled()

    await type('What should we call you?', 'Ar')
    expect(button('Save')).toBeDisabled()

    await type('What should we call you?', 'ARI')
    expect(button('Save')).toBeEnabled()
    await press('Save')
    expect(
      await screen.findByRole('button', { name: 'ARI, Saved online · Edit my profile' }),
    ).toBeTruthy()
  })

  test('another country needs another province', async () => {
    await openProfile()
    await pick('Which country do you live in?', 'Zambia', 'zam')
    expect(button('Which province do you live in?: Select your province')).toBeTruthy()
    expect(button('Save')).toBeDisabled()
  })

  test('when saving fails, the answers are kept', async () => {
    const accounts = await openProfile()
    jest.spyOn(accounts, 'updateProfile').mockRejectedValueOnce(new Error('storage'))
    await type('What should we call you?', 'Arianna')
    await press('Save')

    expect(await screen.findByText(ERROR)).toBeTruthy()
    expect(screen.getByDisplayValue('Arianna')).toBeTruthy()
  })

  test('when the details cannot be read, it says so and can try again', async () => {
    const accounts = await openSettings()
    jest.spyOn(accounts, 'getDetails').mockRejectedValueOnce(new Error('storage'))
    await press('Ari, Saved online · Edit my profile')
    expect(await screen.findByText(ERROR)).toBeTruthy()

    await press('Try again')
    expect(await screen.findByDisplayValue('Ari')).toBeTruthy()
  })
})

test('the friend is changed once saved', async () => {
  await openSettings()
  await press('My friend, Ari')
  await heading('My friend')
  expect(screen.getByRole('radio', { name: 'Ari' })).toBeChecked()
  expect(button('Save')).toBeDisabled()

  await choose('Shiko')
  await press('Save')
  expect(await screen.findByRole('button', { name: 'My friend, Shiko' })).toBeTruthy()
})

test('the background is changed once saved', async () => {
  const accounts = await openSettings()
  await press('My background, Hills')
  await heading('My background')
  await choose('Desert')
  await press('Save')

  expect(await screen.findByRole('button', { name: 'My background, Desert' })).toBeTruthy()
  expect(await accounts.listProfiles()).toContainEqual(
    expect.objectContaining({ name: 'Ari', theme: 'desert' }),
  )
})

describe('while saving', () => {
  const saveSlowly = async () => {
    const accounts = await openSettings()
    const updateProfile = accounts.updateProfile
    let answer: { finish(): void; fail(): void }
    jest.spyOn(accounts, 'updateProfile').mockImplementation(async (...changes) => {
      await new Promise<void>((resolve, reject) => {
        answer = { finish: resolve, fail: () => reject(new Error('storage')) }
      })
      return updateProfile(...changes)
    })
    const onHardwareBack = jest.spyOn(BackHandler, 'addEventListener')
    await press('My friend, Ari')
    await choose('Shiko')
    await fireEvent.press(button('Save'))
    return {
      finish: () => act(async () => answer.finish()),
      fail: () => act(async () => answer.fail()),
      hardwareBack: () =>
        act(async () => onHardwareBack.mock.calls.forEach(([, goBack]) => goBack({} as never))),
    }
  }

  test('the screen stays, so a failure is seen', async () => {
    const { fail, hardwareBack } = await saveSlowly()
    await userEvent.press(button('Back'))
    await hardwareBack()
    await tab('Settings')
    expect(await heading('My friend')).toBeTruthy()

    await fail()
    expect(await screen.findByText(ERROR)).toBeTruthy()
    await press('Back')
    expect(await screen.findByRole('button', { name: 'My friend, Ari' })).toBeTruthy()
  })

  test('the answers cannot change', async () => {
    const { finish } = await saveSlowly()
    await userEvent.press(screen.getByRole('radio', { name: 'Kuku' })).catch(() => {})
    expect(screen.getByRole('radio', { name: 'Shiko' })).toBeChecked()

    await finish()
    expect(await screen.findByRole('button', { name: 'My friend, Shiko' })).toBeTruthy()
  })
})

test('leaving without saving changes nothing', async () => {
  await openSettings()
  await press('My friend, Ari')
  await choose('Shiko')
  await press('Back')
  expect(await screen.findByRole('button', { name: 'My friend, Ari' })).toBeTruthy()
})

test('the language changes', async () => {
  await openSettings()
  await press('Language, English')
  await choose('Français')
  await press('Confirm')
  expect(await heading('Réglages')).toBeTruthy()
})

test('the legal texts open inside the tab', async () => {
  await openSettings()
  await press('Terms and Conditions')
  expect(await heading('Terms and Conditions')).toBeTruthy()
  expect(screen.getAllByRole('tab')).toHaveLength(4)
  await press('Back')
  await press('Privacy Policy')
  expect(await heading('Privacy Policy')).toBeTruthy()
})

test.each([
  'Safe space, Reminders, predictions, PIN',
  'Tutorials, Learn how to use Oky',
  'About Oky',
  'Contact Oky',
])('"%s" is announced as coming soon', async (row) => {
  await openSettings()
  await press(row)
  expect(await screen.findByText('Coming soon')).toBeTruthy()
})

describe('Share Oky', () => {
  const message = 'I use Oky to learn about my body and growing up. Try it too: https://okyapp.info'

  test('opens the share sheet of the phone', async () => {
    const share = jest.spyOn(Share, 'share').mockResolvedValue({
      action: 'sharedAction',
      activityType: undefined,
    })
    await openSettings()
    await press('Share Oky')
    expect(share).toHaveBeenCalledWith({ message })
    expect(screen.queryByText(message)).toBeNull()
  })

  test('shows the text to copy when there is no share sheet', async () => {
    jest.spyOn(Share, 'share').mockRejectedValue(new Error('not supported'))
    await openSettings()
    await press('Share Oky')
    expect(await screen.findByText(message)).toBeTruthy()
  })

  test('changing their mind is not an error', async () => {
    const cancelled = Object.assign(new Error('cancelled'), { name: 'AbortError' })
    jest.spyOn(Share, 'share').mockRejectedValue(cancelled)
    await openSettings()
    await press('Share Oky')
    expect(screen.queryByText(message)).toBeNull()
  })
})

test('logging out asks first, then shows the profiles without a way back', async () => {
  await openSettings()
  await press('Switch profile or log out')
  await press('No, stay')
  expect(await heading('Settings')).toBeTruthy()

  await press('Switch profile or log out')
  await press('Yes, log out')
  expect(await heading("Who's using Oky?")).toBeTruthy()
  expect(screen.queryByRole('tab')).toBeNull()

  await press('Back')
  expect(await heading('Welcome to Oky!')).toBeTruthy()
})

test('the next person sees their own profile', async () => {
  await openSettings()
  await press('My friend, Ari')
  await press('Back')
  await press('Switch profile or log out')
  await press('Yes, log out')
  await press('Ali, Saved online')
  await type('Your password', 'oky')
  await press('Log in')

  expect(await heading('Welcome, Ali!')).toBeTruthy()
  await tab('Settings')
  expect(button('My friend, Kuku')).toBeTruthy()
  expect(screen.queryByText('Ari')).toBeNull()
})

describe('Delete my account', () => {
  const openDelete = async () => {
    const accounts = await openSettings()
    await press('Delete my account')
    await heading('Delete your account?')
    return accounts
  }

  test('can be cancelled', async () => {
    const accounts = await openDelete()
    await press('No, keep my account')
    expect(await heading('Settings')).toBeTruthy()
    expect(await accounts.listProfiles()).toHaveLength(3)
  })

  test('needs the password', async () => {
    const accounts = await openDelete()
    expect(button('Yes, delete everything')).toBeDisabled()
    await type('Your password', 'wrong')
    await press('Yes, delete everything')

    expect(await screen.findByText('That password is not right. Try again.')).toBeTruthy()
    expect(await accounts.listProfiles()).toHaveLength(3)

    await type('Your password', 'oky')
    await press('Yes, delete everything')
    expect(await heading('Welcome to Oky!')).toBeTruthy()
    expect(screen.queryByRole('tab')).toBeNull()
    expect(await accounts.listProfiles()).toHaveLength(2)
  })

  test('says when it failed', async () => {
    const accounts = await openDelete()
    jest.spyOn(accounts, 'deleteAccount').mockRejectedValueOnce(new Error('storage'))
    await type('Your password', 'oky')
    await press('Yes, delete everything')
    expect(await screen.findByText(ERROR)).toBeTruthy()
  })

  test('cannot be closed or repeated while deleting', async () => {
    const accounts = await openDelete()
    let finish = () => {}
    const deleteAccount = jest.spyOn(accounts, 'deleteAccount').mockImplementation(async () => {
      await new Promise<void>((resolve) => (finish = resolve))
      return { ok: true }
    })
    await type('Your password', 'oky')
    await fireEvent.press(button('Yes, delete everything'))
    await fireEvent.press(button('Yes, delete everything'))
    expect(button('No, keep my account')).toBeDisabled()
    await userEvent.press(button('Close'))
    expect(await heading('Delete your account?')).toBeTruthy()

    await act(async () => finish())
    expect(await heading('Welcome to Oky!')).toBeTruthy()
    expect(deleteAccount).toHaveBeenCalledTimes(1)
  })
})

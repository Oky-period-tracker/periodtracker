import { fireEvent, render, screen, userEvent } from '@testing-library/react-native'
import { type ReactElement, useState } from 'react'
import { Text } from 'react-native'
import { SafeAreaProvider } from 'react-native-safe-area-context'

import { I18nProvider } from '../src/i18n/I18nProvider'
import { Button } from '../src/ui/Button'
import { ChoiceButton } from '../src/ui/ChoiceButton'
import { PasswordField } from '../src/ui/PasswordField'
import { ScreenLayout } from '../src/ui/ScreenLayout'
import { SelectField } from '../src/ui/SelectField'
import { TextField } from '../src/ui/TextField'
import { colors } from '../src/ui/theme'

const renderUi = (element: ReactElement) =>
  render(
    <SafeAreaProvider>
      <I18nProvider>{element}</I18nProvider>
    </SafeAreaProvider>,
  )

test('a disabled button does nothing', async () => {
  const onPress = jest.fn()
  await renderUi(<Button label="Continue" onPress={onPress} disabled />)

  await userEvent.press(screen.getByRole('button', { name: 'Continue' }))

  expect(onPress).not.toHaveBeenCalled()
  expect(screen.getByRole('button', { name: 'Continue' })).toBeDisabled()
})

test('a button ignores presses until its action is finished', async () => {
  let finish = () => {}
  const onPress = jest.fn(() => new Promise<void>((resolve) => (finish = resolve)))
  await renderUi(<Button label="Continue" onPress={onPress} />)
  const button = screen.getByRole('button', { name: 'Continue' })

  await fireEvent.press(button)
  await fireEvent.press(button)
  expect(onPress).toHaveBeenCalledTimes(1)

  finish()
  await fireEvent.press(await screen.findByRole('button', { name: 'Continue' }))
  expect(onPress).toHaveBeenCalledTimes(2)
})

test('a field shows its error', async () => {
  await renderUi(<TextField label="Name" value="A" onChangeText={() => {}} error="Too short" />)

  expect(screen.getByLabelText('Name')).toBeTruthy()
  expect(screen.getByText('Too short')).toBeTruthy()
})

test('a password is hidden until Show is pressed', async () => {
  await renderUi(<PasswordField label="Your password" value="secret" onChangeText={() => {}} />)
  expect(screen.getByLabelText('Your password').props.secureTextEntry).toBe(true)

  await userEvent.press(screen.getByRole('button', { name: 'Show: Your password' }))
  expect(screen.getByLabelText('Your password').props.secureTextEntry).toBe(false)

  await userEvent.press(screen.getByRole('button', { name: 'Hide: Your password' }))
  expect(screen.getByLabelText('Your password').props.secureTextEntry).toBe(true)
})

function CountryField({ onChange }: { onChange(value: string): void }) {
  const [value, setValue] = useState<string>()
  return (
    <SelectField
      label="Country"
      placeholder="Select your country"
      value={value}
      options={[
        { value: 'CI', label: "Côte d'Ivoire" },
        { value: 'MA', label: 'Morocco' },
        { value: 'ZM', label: 'Zambia' },
      ]}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
      searchable
    />
  )
}

test('a searchable list ignores accents and capitals', async () => {
  const onChange = jest.fn()
  await renderUi(<CountryField onChange={onChange} />)
  await userEvent.press(screen.getByRole('button', { name: 'Country: Select your country' }))

  await userEvent.type(screen.getByLabelText('Search'), 'COTE')
  expect(screen.queryByText('Morocco')).toBeNull()
  await userEvent.press(screen.getByRole('button', { name: "Côte d'Ivoire" }))

  expect(onChange).toHaveBeenCalledWith('CI')
  expect(screen.getByRole('button', { name: "Country: Côte d'Ivoire" })).toBeTruthy()
  expect(screen.queryByLabelText('Search')).toBeNull()
})

test('a searchable list says when nothing is found, and starts again when reopened', async () => {
  await renderUi(<CountryField onChange={() => {}} />)
  await userEvent.press(screen.getByRole('button', { name: 'Country: Select your country' }))
  await userEvent.type(screen.getByLabelText('Search'), 'xyz')
  expect(screen.getByText('Nothing found')).toBeTruthy()

  await userEvent.press(screen.getByRole('button', { name: 'Close' }))
  await userEvent.press(screen.getByRole('button', { name: 'Country: Select your country' }))
  expect(screen.getByRole('button', { name: 'Morocco' })).toBeTruthy()
})

test('a choice tells accessibility tools whether it is selected', async () => {
  await renderUi(
    <>
      <ChoiceButton label="Village" selected onPress={() => {}} />
      <ChoiceButton label="City" selected={false} onPress={() => {}} />
    </>,
  )
  expect(screen.getByRole('radio', { name: 'Village' })).toBeChecked()
  expect(screen.getByRole('radio', { name: 'City' })).not.toBeChecked()
})

test('a screen has Help, and Back only when it can go back', async () => {
  const onBack = jest.fn()
  const { rerender } = await renderUi(
    <ScreenLayout>
      <Text>Body</Text>
    </ScreenLayout>,
  )
  expect(screen.queryByRole('button', { name: 'Back' })).toBeNull()

  await userEvent.press(screen.getByRole('button', { name: 'Help' }))
  expect(screen.getByText('Coming soon')).toBeTruthy()
  await userEvent.press(screen.getByRole('button', { name: 'Close' }))
  expect(screen.queryByText('Coming soon')).toBeNull()

  await rerender(
    <SafeAreaProvider>
      <I18nProvider>
        <ScreenLayout onBack={onBack}>
          <Text>Body</Text>
        </ScreenLayout>
      </I18nProvider>
    </SafeAreaProvider>,
  )
  await userEvent.press(screen.getByRole('button', { name: 'Back' }))
  expect(onBack).toHaveBeenCalledTimes(1)
})

test('a rule is readable from the start, and becomes an error after leaving the field', async () => {
  await renderUi(
    <TextField
      label="Name"
      value="A"
      onChangeText={() => {}}
      rule={{ text: 'Use at least 3 characters.', isMet: false }}
    />,
  )
  // Always on the page: a message that appears on leaving would move the button being pressed
  const rule = () => screen.getByText('Use at least 3 characters.')
  expect(rule()).toHaveStyle({ color: colors.textMuted })

  await fireEvent(screen.getByLabelText('Name'), 'blur')

  expect(rule()).toHaveStyle({ color: colors.error })
})

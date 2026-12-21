/* global jest */
jest.mock(
  'react-native-safe-area-context',
  () => require('react-native-safe-area-context/jest/mock').default,
)
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
// The animations run in JavaScript, without the native library
jest.mock('react-native-worklets', () => require('react-native-worklets/lib/module/mock'))
// Tests never use the real internet
global.fetch = async () => {
  throw new Error('No internet in the tests')
}

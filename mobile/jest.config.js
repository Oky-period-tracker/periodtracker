module.exports = {
  preset: 'jest-expo',
  // The animations then run in JavaScript, without the native library
  resolver: 'react-native-reanimated/jest/resolver.js',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  moduleNameMapper: {
    '^@oky/pack/avatarPictures$': '<rootDir>/__tests__/helpers/avatarPictures.js',
    '^@oky/pack/(.*)$': '<rootDir>/../packs/whitelabel/$1',
  },
  testTimeout: 20000, // some tests fill in the whole sign-up
  setupFiles: ['<rootDir>/jest.env.js', 'react-native-gesture-handler/jestSetup.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
}

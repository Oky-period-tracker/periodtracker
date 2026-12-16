module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  testTimeout: 20000, // some tests fill in the whole sign-up
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
}

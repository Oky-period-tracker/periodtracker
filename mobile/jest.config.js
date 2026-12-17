module.exports = {
  preset: 'jest-expo',
  testPathIgnorePatterns: ['/node_modules/', '<rootDir>/__tests__/helpers/'],
  moduleNameMapper: {
    '^@oky/pack/avatarPictures$': '<rootDir>/__tests__/helpers/avatarPictures.js',
    '^@oky/pack/(.*)$': '<rootDir>/../packs/whitelabel/$1',
  },
  testTimeout: 20000, // some tests fill in the whole sign-up
  setupFiles: ['<rootDir>/jest.env.js'],
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
}

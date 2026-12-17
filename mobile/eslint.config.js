const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  { ignores: ['.expo', 'android', 'dist', 'ios'] },
  { rules: { 'no-console': 'error' } },
  // The files of the country pack: metro.pack.js finds them
  { rules: { 'import/no-unresolved': ['error', { ignore: ['^@oky/pack/'] }] } },
  {
    files: ['metro.pack.js', '__tests__/pack.test.js'],
    languageOptions: { globals: { __dirname: 'readonly' } },
  },
])

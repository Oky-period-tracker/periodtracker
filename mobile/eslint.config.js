const { defineConfig } = require('eslint/config')
const expoConfig = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expoConfig,
  { ignores: ['.expo', 'android', 'dist', 'ios'] },
  { rules: { 'no-console': 'error' } },
])

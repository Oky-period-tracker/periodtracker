import { Platform } from 'react-native'

/** On the web, the CMS refuses pages from other addresses during development: see metro.config.js */
const isWebDevelopment = __DEV__ && Platform.OS === 'web'

/**
 * Address of the CMS. EXPO_PUBLIC_API_BASE_CMS_URL changes it, for example for another
 * country.
 */
export const CMS_URL = isWebDevelopment
  ? '/cms'
  : process.env.EXPO_PUBLIC_API_BASE_CMS_URL || 'https://cms.okyapp.info'

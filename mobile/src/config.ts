import { Platform } from 'react-native'

/** On the web, the CMS refuses pages from other addresses during development: see metro.config.js */
const isWebDevelopment = __DEV__ && Platform.OS === 'web'

/** During development, nothing is created or read on the real servers. */
const defaults = __DEV__
  ? { api: 'https://api-dev.okyapp.info', cms: 'https://cms-dev.okyapp.info' }
  : { api: 'https://api.okyapp.info', cms: 'https://cms.okyapp.info' }

/** Address of the API. EXPO_PUBLIC_API_BASE_URL changes it, for example for another country. */
export const API_URL = process.env.EXPO_PUBLIC_API_BASE_URL || defaults.api

/** Address of the CMS. EXPO_PUBLIC_API_BASE_CMS_URL changes it in the same way. */
export const CMS_URL = isWebDevelopment
  ? '/cms'
  : process.env.EXPO_PUBLIC_API_BASE_CMS_URL || defaults.cms

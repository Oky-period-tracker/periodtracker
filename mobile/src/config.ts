import { Platform } from 'react-native'

/** On the web, the CMS refuses pages from other addresses during development: see metro.config.js */
const isWebDevelopment = __DEV__ && Platform.OS === 'web'

/** @throws When it is missing: the app must not choose a server by itself. */
function required(name: string, value: string | undefined) {
  if (!value) {
    throw new Error(`${name} is missing. Copy .env.dist to .env.local and fill it in.`)
  }
  return value
}

// Expo replaces these only when they are written in full
const apiUrl = required('EXPO_PUBLIC_API_BASE_URL', process.env.EXPO_PUBLIC_API_BASE_URL)
const cmsUrl = required('EXPO_PUBLIC_API_BASE_CMS_URL', process.env.EXPO_PUBLIC_API_BASE_CMS_URL)

/** Address of the API */
export const API_URL = apiUrl

/** Address of the CMS */
export const CMS_URL = isWebDevelopment ? '/cms' : cmsUrl

import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

/** A browser has no safe place: there, accounts last until the page is closed. */
const pageMemory = () => {
  const values = new Map<string, string>()
  return {
    getItem: async (key: string) => values.get(key) ?? null,
    setItem: async (key: string, value: string) => void values.set(key, value),
    deleteItem: async (key: string) => void values.delete(key),
  }
}

/** Keychain on iPhone, Keystore on Android. */
export const secureStorage =
  Platform.OS === 'web'
    ? pageMemory()
    : {
        getItem: (key: string) => SecureStore.getItemAsync(key),
        setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
        deleteItem: (key: string) => SecureStore.deleteItemAsync(key),
      }

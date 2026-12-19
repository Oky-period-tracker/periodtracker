import { renderHook } from '@testing-library/react-hooks'
import { useAccessibilityLabel } from '../../../src/hooks/useAccessibilityLabel'
import { Platform } from 'react-native'

jest.mock('../../../src/hooks/useTranslate', () => ({
  useTranslate: jest.fn(() => (key: string) => {
    const translations: Record<string, string> = {
      test_label: 'Test Label',
      accessibility_prompt: 'Double-tap to activate',
    }
    return translations[key] || key
  }),
}))

describe('useAccessibilityLabel', () => {
  const originalOS = Platform.OS

  afterEach(() => {
    Platform.OS = originalOS
  })

  describe.each([
    ['ios', 'Test Label. Double-tap to activate', 'test_label. Double-tap to activate'],
    ['android', 'Test Label', 'test_label'],
  ] as const)('on %s', (os, translated, raw) => {
    beforeEach(() => {
      Platform.OS = os
    })

    it('translates the label by default', () => {
      const { result } = renderHook(() => useAccessibilityLabel())
      expect(result.current('test_label')).toBe(translated)
    })

    it('keeps the raw label when translation is disabled', () => {
      const { result } = renderHook(() => useAccessibilityLabel())
      expect(result.current('test_label', false)).toBe(raw)
    })
  })

  it('returns an empty string for an empty label key', () => {
    const { result } = renderHook(() => useAccessibilityLabel())
    const getLabel = result.current
    expect(getLabel('')).toBe('')
  })
})

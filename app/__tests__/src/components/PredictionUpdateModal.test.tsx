import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react-native'
import { PredictionUpdateModal } from '../../../src/components/PredictionUpdateModal'
import { LEARN_MORE_ARTICLE_IDS } from '../../../src/config/learnMore'
import { appTranslations } from '../../../src/resources/translations'

const mockNavigate = jest.fn()
const mockSetQuery = jest.fn()
let mockState: Record<string, unknown>

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
}))
jest.mock('../../../src/screens/EncyclopediaScreen/EncyclopediaContext', () => ({
  useEncyclopedia: () => ({ setQuery: mockSetQuery }),
}))
jest.mock('react-redux', () => ({
  useSelector: (selector: (s: unknown) => unknown) => selector(mockState),
  useDispatch: () => jest.fn(),
}))

const en = appTranslations.en
const article = (extra = {}) => ({ id: 'a1', title: 'T', content: 'C', live: true, ...extra })
const content = (articles: object) => ({
  app: { locale: 'en' },
  auth: { user: null },
  content: {
    articles: { byId: articles, allIds: Object.keys(articles) },
    subCategories: { byId: { s1: { id: 's1', name: 'S', articles: ['a0', 'a1'] } }, allIds: ['s1'] },
  },
})

beforeEach(() => {
  jest.clearAllMocks()
  LEARN_MORE_ARTICLE_IDS.predictions = []
  mockState = content({ a1: article() })
})

describe('PredictionUpdateModal', () => {
  it('goes through the three screens and closes on the last one', () => {
    const onClose = jest.fn()
    render(<PredictionUpdateModal visible onClose={onClose} />)
    expect(screen.getByText(en.prediction_update_title)).toBeTruthy()
    fireEvent.press(screen.getByText(en.prediction_update_next))
    expect(screen.getByText(en.prediction_update_colors_title)).toBeTruthy()
    expect(screen.getByText(en.calendar_legend_ovulation)).toBeTruthy()
    fireEvent.press(screen.getByText(en.prediction_update_next))
    // The same message she sees on the calendar
    expect(screen.getByText(en.calendar_msg_paused_title)).toBeTruthy()
    expect(screen.getByText(en.calendar_msg_paused_body)).toBeTruthy()
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.press(screen.getByText(en.prediction_update_got_it))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('starts again from the first screen when reopened', () => {
    const { rerender } = render(<PredictionUpdateModal visible onClose={jest.fn()} />)
    fireEvent.press(screen.getByText(en.prediction_update_next))
    rerender(<PredictionUpdateModal visible={false} onClose={jest.fn()} />)
    rerender(<PredictionUpdateModal visible onClose={jest.fn()} />)
    expect(screen.getByText(en.prediction_update_title)).toBeTruthy()
  })

  it('hides "Learn more" until the article is in the app', () => {
    render(<PredictionUpdateModal visible onClose={jest.fn()} />)
    expect(screen.queryByText(en.prediction_update_learn_more)).toBeNull()
  })

  it.each([
    ['not live', article({ live: false })],
    ['for older girls', article({ ageRestrictionLevel: 18 })],
  ])('hides "Learn more" when the article is %s', (_, a1) => {
    LEARN_MORE_ARTICLE_IDS.predictions = ['a1']
    mockState = content({ a1 })
    render(<PredictionUpdateModal visible onClose={jest.fn()} />)
    expect(screen.queryByText(en.prediction_update_learn_more)).toBeNull()
  })

  it('"Learn more" closes the pop-up and opens that article', () => {
    LEARN_MORE_ARTICLE_IDS.predictions = ['other-language', 'a1']
    const onClose = jest.fn()
    render(<PredictionUpdateModal visible onClose={onClose} />)
    fireEvent.press(screen.getByText(en.prediction_update_learn_more))
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mockSetQuery).toHaveBeenCalledWith('')
    expect(mockNavigate).toHaveBeenCalledWith('encyclopedia', {
      screen: 'Articles',
      params: { subcategoryId: 's1', articleId: 'a1' },
      initial: false,
    })
  })
})

it('every language has the pop-up strings', () => {
  const keys = Object.keys(en).filter((k) => k.startsWith('prediction_update_'))
  expect(keys).toHaveLength(9)
  Object.values(appTranslations).forEach((t) =>
    keys.forEach((k) => expect(t[k as keyof typeof t]).toBeTruthy()),
  )
})

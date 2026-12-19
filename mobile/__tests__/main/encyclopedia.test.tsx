import { act, screen, userEvent } from '@testing-library/react-native'
import { Linking } from 'react-native'

import { parseArticles } from '../../src/core/articles/articles'
import type { Article, ArticleService } from '../../src/core/articles/types'
import type { Language } from '../../src/i18n/I18nProvider'
import * as Rows from '../../src/ui/Rows'
import { englishArticles, frenchArticles, item } from '../helpers/articles'
import { button, choose, heading, pick, press, renderAsAri, tab, type } from '../helpers/renderApp'

const FAILED = 'Connect to the internet to load the articles.'

const fakeArticles = (saved: Partial<Record<Language, Article[]>> = {}) => {
  const online = { en: englishArticles, fr: frenchArticles }
  return {
    readSaved: jest.fn<Promise<Article[] | null>, [Language]>(async (l) => saved[l] ?? null),
    download: jest.fn<Promise<Article[] | null>, [Language]>(async (l) => online[l]),
  } satisfies ArticleService
}

const openEncyclopedia = async (articles = fakeArticles()) => {
  const accounts = await renderAsAri({ articles })
  await tab('Encyclopedia')
  await heading('Encyclopedia')
  return { accounts, articles }
}

const row = (name: string) => screen.findByRole('button', { name })
const search = (text: string) => type('Search the encyclopedia', text)

test('from a category to an answer, and back', async () => {
  await openEncyclopedia()
  await press('Puberty')
  await heading('Puberty')
  await press('Body changes')
  await heading('Body changes')
  expect(screen.queryByText('Your skin makes oil.')).toBeNull()
  expect(await row('Why do I get spots?')).toBeCollapsed()

  await press('Why do I get spots?')
  expect(screen.getByText('Your skin makes oil.')).toBeTruthy()
  expect(await row('Why do I get spots?')).toBeExpanded()
  await press('Why do I get spots?')
  expect(screen.queryByText('Your skin makes oil.')).toBeNull()

  await press('Back')
  await heading('Puberty')
  await press('Back')
  expect(await row('Mental health')).toBeTruthy()
})

test('the only article of a topic is already open', async () => {
  await openEncyclopedia()
  await press('Mental health')
  await press('Feelings')
  expect(await screen.findByText('Feelings change. Your skin is fine.')).toBeTruthy()
})

describe('searching', () => {
  test('a result opens its answer, at the top', async () => {
    await openEncyclopedia()
    await search('grow')
    expect(screen.queryByRole('button', { name: 'Mental health' })).toBeNull()
    await press('When will I grow?, Puberty · Body changes')

    await heading('Body changes')
    expect(screen.getByText('Everybody is different.')).toBeTruthy()
    const questions = screen.getAllByRole('button', { name: /\?$/ })
    expect(questions[0]).toHaveAccessibleName('When will I grow?')

    await press('Back') // the search is still there
    expect(await row('When will I grow?, Puberty · Body changes')).toBeTruthy()
    await press('Clear the search')
    expect(await row('Mental health')).toBeTruthy()
  })

  test('one letter is not a search', async () => {
    await openEncyclopedia()
    await search('w')
    expect(await row('Mental health')).toBeTruthy()
  })

  test('the rows are not rendered again when the search stays the same', async () => {
    await openEncyclopedia()
    await search('why')
    await row('Why am I sad?, Mental health · Feelings')
    const linkRow = jest.spyOn(Rows, 'LinkRow')
    await userEvent.type(screen.getByLabelText('Search the encyclopedia'), ' ')
    expect(screen.getByLabelText('Search the encyclopedia')).toHaveDisplayValue('why ')
    expect(linkRow).not.toHaveBeenCalled()
    linkRow.mockRestore()
  })

  test('says when nothing is found', async () => {
    await openEncyclopedia()
    await search('zebra')
    expect(await screen.findByText('Nothing found. Try another word.')).toBeTruthy()
  })

  test('a long list is cut, and says so', async () => {
    const articles = fakeArticles()
    const many = Array.from({ length: 40 }, (_, index) => item(`${index}`))
    articles.download.mockResolvedValue(parseArticles(many))
    await openEncyclopedia(articles)
    await search('title')
    expect(await screen.findAllByRole('button', { name: /^Title/ })).toHaveLength(30)
    expect(screen.getByText('These are the first 30. Add a word to find your answer.')).toBeTruthy()
  })
})

describe('the age limit', () => {
  test('explains when there are no articles for this age and updates after a profile edit', async () => {
    const articles = fakeArticles()
    articles.download.mockResolvedValue(parseArticles([item('older', { ageRestrictionLevel: 16 })]))
    await openEncyclopedia(articles)
    expect(await screen.findByText('There are no articles for your age yet.')).toBeTruthy()
    expect(screen.queryByLabelText('Search the encyclopedia')).toBeNull()
    expect(screen.queryByText(FAILED)).toBeNull()

    await tab('Settings')
    await press('Ari, Saved online · Edit my profile')
    await pick('How old are you?', 'I am 16 years old')
    await press('Save')
    await heading('Settings')
    await tab('Encyclopedia')
    expect(await row('Puberty')).toBeTruthy()
    expect(screen.getByLabelText('Search the encyclopedia')).toBeTruthy()
  })

  test('hides articles, also from the search, until the person is old enough', async () => {
    await openEncyclopedia()
    await press('Puberty')
    await press('Body changes')
    await row('Why do I get spots?')
    expect(screen.queryByRole('button', { name: 'For older readers' })).toBeNull()
    await press('Back')
    await press('Back')
    await search('older')
    expect(await screen.findByText('Nothing found. Try another word.')).toBeTruthy()

    await tab('Settings')
    await press('Ari, Saved online · Edit my profile')
    await pick('How old are you?', 'I am 16 years old')
    await press('Save')
    await heading('Settings')
    await tab('Encyclopedia')
    expect(await row('For older readers, Puberty · Body changes')).toBeTruthy()
  })

  test('a blank birth date only allows public articles in search', async () => {
    await renderAsAri({
      prepare: (accounts) => {
        jest.spyOn(accounts, 'getDetails').mockResolvedValue({ dateOfBirth: '' })
      },
    })
    await tab('Encyclopedia')
    await search('older')
    expect(await screen.findByText('Nothing found. Try another word.')).toBeTruthy()
    await search('spots')
    expect(await row('Why do I get spots?, Puberty · Body changes')).toBeTruthy()
  })

  test('hides them when the age cannot be read', async () => {
    const articles = fakeArticles()
    await renderAsAri({
      articles,
      prepare: (accounts) => {
        jest.spyOn(accounts, 'getDetails').mockRejectedValue(new Error('storage'))
      },
    })
    await tab('Encyclopedia')
    await press('Puberty')
    await press('Body changes')
    expect(await row('Why do I get spots?')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'For older readers' })).toBeNull()
  })
})

describe('downloading', () => {
  test('starts before the tab is opened, once', async () => {
    const articles = fakeArticles()
    await renderAsAri({ articles })
    expect(articles.download).toHaveBeenCalledTimes(1)
    await tab('Encyclopedia')
    await row('Puberty')
    expect(articles.download).toHaveBeenCalledTimes(1)
  })

  test('checks again after an hour', async () => {
    const { articles } = await openEncyclopedia()
    const now = Date.now()
    const clock = jest.spyOn(Date, 'now').mockReturnValue(now + 61 * 60 * 1000)
    await tab('Feed')
    await tab('Encyclopedia')
    expect(articles.download).toHaveBeenCalledTimes(2)
    clock.mockRestore()
  })

  test('without internet, the saved articles are shown', async () => {
    const articles = fakeArticles({ en: englishArticles })
    articles.download.mockRejectedValue(new Error('offline'))
    await openEncyclopedia(articles)
    expect(await row('Puberty')).toBeTruthy()
    expect(screen.queryByText(FAILED)).toBeNull()
  })

  test('without internet, the saved articles are read only once', async () => {
    const articles = fakeArticles({ en: englishArticles })
    articles.download.mockRejectedValue(new Error('offline'))
    await openEncyclopedia(articles)
    await press('Puberty')
    await press('Back')
    expect(await row('Puberty')).toBeTruthy()
    expect(articles.download.mock.calls.length).toBeGreaterThan(1) // it did try again
    expect(articles.readSaved).toHaveBeenCalledTimes(1)
  })

  test('without internet and saved articles, it says so and can try again', async () => {
    const articles = fakeArticles()
    articles.download.mockRejectedValue(new Error('offline'))
    await openEncyclopedia(articles)
    expect(await screen.findByText(FAILED)).toBeTruthy()

    articles.download.mockResolvedValue(englishArticles)
    await press('Try again')
    expect(await row('Puberty')).toBeTruthy()
    expect(screen.queryByText(FAILED)).toBeNull()
  })

  test('shows that it is loading', async () => {
    const articles = fakeArticles()
    let finish = (_: Article[]) => {}
    articles.download.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    await openEncyclopedia(articles)
    expect(screen.getByLabelText('Loading the articles…')).toBeTruthy()
    await act(async () => finish(englishArticles))
    expect(await row('Puberty')).toBeTruthy()
  })

  test('a new version replaces what is open', async () => {
    const articles = fakeArticles({ en: englishArticles })
    let finish = (_: Article[]) => {}
    articles.download.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    await openEncyclopedia(articles)
    await press('Puberty')
    await press('Body changes')
    await heading('Body changes')
    await act(async () =>
      finish(parseArticles([item('new', { subcat_id: 'n', category_title: 'New' })])),
    )
    // The open topic is gone
    expect(await row('New')).toBeTruthy()
    expect(await heading('Encyclopedia')).toBeTruthy()
  })
})

test('the language changes the articles, also when a topic is open', async () => {
  await openEncyclopedia()
  await press('Puberty')
  await press('Body changes')
  await tab('Settings')
  await press('Language, English')
  await choose('Français')
  await press('Confirm')
  await tab('Encyclopédie')
  expect(await heading('Encyclopédie')).toBeTruthy()
  expect(await row('Puberté')).toBeTruthy()
  expect(screen.queryByRole('button', { name: 'Puberty' })).toBeNull()
})

test('a link in an article opens the browser', async () => {
  const openURL = jest.spyOn(Linking, 'openURL').mockRejectedValue(new Error('no browser'))
  const articles = fakeArticles()
  articles.download.mockResolvedValue(
    parseArticles([item('a', { article_text: 'Read link::https://example.org' })]),
  )
  await openEncyclopedia(articles)
  await press('Puberty')
  await press('Body changes')
  await userEvent.press(await screen.findByRole('link', { name: 'https://example.org' }))
  expect(openURL).toHaveBeenCalledWith('https://example.org')
})

test('the next person does not see the last search', async () => {
  await openEncyclopedia()
  await search('spots')
  await tab('Settings')
  await press('Switch profile or log out')
  await press('Yes, log out')
  await press('Ali, Saved online')
  await type('Your password', 'oky')
  await press('Log in')
  await tab('Encyclopedia')
  expect(await row('Puberty')).toBeTruthy()
  expect(button('Mental health')).toBeTruthy()
})

import {
  articlesForAge,
  parseArticles,
  prepareSearch,
  splitText,
  toCategories,
} from '../../src/core/articles/articles'
import { englishArticles, frenchArticles, item } from '../helpers/articles'

const ids = (articles: { id: string }[]) => articles.map(({ id }) => id)

describe('reading the answer of the CMS', () => {
  test('keeps what the app needs', () => {
    expect(
      parseArticles([item('a', { ageRestrictionLevel: 12, article_text: ' Hello \n' })]),
    ).toEqual([
      {
        id: 'a',
        title: 'Title a',
        text: 'Hello',
        minimumAge: 12,
        category: { id: 'puberty', title: 'Puberty', emoji: '🌷' },
        topic: { id: 'body', title: 'Body changes' },
      },
    ])
  })

  test('an article without a title uses its topic', () => {
    expect(parseArticles([item('a', { article_heading: '  ' })])[0].title).toBe('Body changes')
  })

  test('lines do not break inside a French word or before its punctuation', () => {
    const [article] = parseArticles([
      item('a', { article_heading: 'Qu´est-ce qui m´arrive ?', article_text: 'Dis « oui » !' }),
    ])
    expect(article.title).toBe('Qu’est-ce qui m’arrive\u00a0?')
    expect(article.text).toBe('Dis «\u00a0oui\u00a0»\u00a0!')
  })

  test('broken articles are left out', () => {
    const broken = [null, 'text', {}, item('a', { article_text: null }), item('b', { cat_id: 3 })]
    expect(ids(parseArticles([...broken, item('c')]))).toEqual(['c'])
  })

  test('only an explicit zero makes an article available to everybody', () => {
    const invalid = ['16+', '', ' ', null, undefined, false, -1, 1.5, [], '1e1']
    const articles = parseArticles([
      item('public'),
      item('zero', { ageRestrictionLevel: '0' }),
      item('older', { ageRestrictionLevel: '16' }),
      ...invalid.map((ageRestrictionLevel, i) => item(`bad-${i}`, { ageRestrictionLevel })),
    ])

    expect(ids(articlesForAge(articles))).toEqual(['public', 'zero'])
    expect(ids(articlesForAge(articles, 15))).toEqual(['public', 'zero'])
    expect(ids(articlesForAge(articles, 16))).toEqual(['public', 'zero', 'older'])
  })

  test.each([[[]], [{}], [null], ['<html>'], [[{}]]])('refuses %j', (answer) => {
    expect(() => parseArticles(answer)).toThrow()
  })
})

test('an article is shown only from its age', () => {
  expect(ids(articlesForAge(englishArticles, 15))).not.toContain('adults')
  expect(ids(articlesForAge(englishArticles, 16))).toContain('adults')
  expect(ids(articlesForAge(englishArticles, undefined))).toEqual(['spots', 'grow', 'sad'])
})

test('articles are grouped by category and topic, in the order of the CMS', () => {
  const categories = toCategories(englishArticles)
  expect(categories.map(({ title }) => title)).toEqual(['Puberty', 'Mental health'])
  expect(categories[0].topics).toHaveLength(1)
  expect(ids(categories[0].topics[0].articles)).toEqual(['spots', 'grow', 'adults'])
})

describe('searching', () => {
  test('titles come before texts', () => {
    const articles = parseArticles([
      item('text', { article_text: 'About skin' }),
      item('title', { article_heading: 'My skin' }),
    ])
    expect(ids(prepareSearch(articles)('SKIN'))).toEqual(['title', 'text'])
  })

  test('every word is needed, in any order', () => {
    expect(ids(prepareSearch(englishArticles)('spots why'))).toEqual(['spots'])
    expect(prepareSearch(englishArticles)('spots sad')).toEqual([])
  })

  test('the category and the topic count too', () => {
    expect(ids(prepareSearch(englishArticles)('mental'))).toEqual(['sad'])
  })

  // This is slow on an old phone, and a search runs on each letter
  test('the articles are simplified once, not on each search', () => {
    const find = prepareSearch(englishArticles)
    find('skin')
    const normalize = jest.spyOn(String.prototype, 'normalize')
    expect(ids(find('spots'))).toEqual(['spots'])
    expect(normalize).toHaveBeenCalledTimes(1) // the search itself
    normalize.mockRestore()
  })

  test.each(["l'ovulation", 'l’ovulation', 'OVULATION', 'regles', 'puberté'])(
    'accents and apostrophes do not matter: %s',
    (query) => {
      expect(ids(prepareSearch(frenchArticles)(query))).toEqual(['fr-1'])
    },
  )
})

test('links and pictures are taken out of the text', () => {
  expect(splitText('Read link::https://example.org now.\nimage::https://a.b/c.png')).toEqual([
    { type: 'text', value: 'Read' },
    { type: 'link', value: 'https://example.org' },
    { type: 'text', value: 'now.' },
    { type: 'image', value: 'https://a.b/c.png' },
  ])
  expect(splitText('link::javascript:alert(1)')).toEqual([
    { type: 'text', value: 'link::javascript:alert(1)' },
  ])
})

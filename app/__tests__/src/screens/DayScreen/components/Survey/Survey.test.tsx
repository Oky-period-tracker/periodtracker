import React from 'react'
import { Alert } from 'react-native'
import { act, fireEvent, render, screen } from '@testing-library/react-native'
import { Provider } from 'react-redux'
import configureMockStore from 'redux-mock-store'
import { Survey as SurveyData, SurveyQuestion } from '../../../../../../src/core/types'
import { Survey } from '../../../../../../src/screens/DayScreen/components/Survey'
import {
  SurveyProvider,
  useSurvey,
} from '../../../../../../src/screens/DayScreen/components/Survey/SurveyContext'

jest.mock('../../../../../../src/hooks/useTranslate', () => ({
  useTranslate: () => (key: string) => key,
}))
jest.mock('../../../../../../src/components/InfoButton', () => ({ InfoButton: () => null }))

const question: SurveyQuestion = {
  id: 'first',
  sort_number: '1',
  surveyId: 'sample',
  question: 'Which activity do you enjoy most?',
  is_multiple: true,
  options: [{ option1: 'Reading' }, { option2: 'Drawing' }],
  next_question: { option1: '', option2: '', option3: '', option4: '', option5: '' },
  response: '',
}

function renderSurvey(questions = [question]) {
  const store = configureMockStore()({ auth: { user: { id: 'local' } } })
  const onFinish = jest.fn()
  const survey: SurveyData = {
    id: 'sample',
    lang: 'en',
    date_created: '2026-01-01',
    live: true,
    isAgeRestricted: false,
    questions,
  }
  let context: ReturnType<typeof useSurvey>
  function Content() {
    context = useSurvey()
    return <Survey />
  }
  render(
    <Provider store={store}>
      <SurveyProvider survey={survey} onFinish={onFinish}>
        <Content />
      </SurveyProvider>
    </Provider>,
  )
  return { store, onFinish, getContext: () => context }
}

function acceptSurvey(questions = [question]) {
  const survey = renderSurvey(questions)
  fireEvent.press(screen.getByText('Yes'))
  fireEvent.press(screen.getByText('confirm'))
  return survey
}

describe('Survey consent', () => {
  it('ignores continue and skip until a choice is made, including on a one-question survey', () => {
    const { store, getContext, onFinish } = renderSurvey()
    const { state, dispatch } = getContext()
    act(() => dispatch({ type: 'continue' }))
    act(() => dispatch({ type: 'skip' }))
    expect(store.getActions()).toEqual([])
    expect(getContext().state).toBe(state)
    expect(onFinish).not.toHaveBeenCalled()
  })

  it('keeps the first question available after an attempted empty confirmation', () => {
    const { store } = renderSurvey([question, { ...question, id: 'second', question: 'Next?' }])
    const confirm = screen.getByText('confirm')
    fireEvent.press(confirm)
    expect(confirm).toBeDisabled()
    expect(screen.getByHintText('select_option_button')).toBeDisabled()
    fireEvent.press(screen.getByText('Yes'))
    expect(screen.queryByHintText('select_option_button')).toBeNull()
    fireEvent.press(screen.getByText('confirm'))
    expect(screen.getByText(question.question)).toBeTruthy()
    expect(store.getActions()).toEqual([])
  })

  it('closes without recording an answer when the user declines', () => {
    const { onFinish, store } = renderSurvey()
    fireEvent.press(screen.getByText('not_now'))
    fireEvent.press(screen.getByText('confirm'))
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(store.getActions()).toEqual([])
  })

  it('records the selected answer only after consent and submission', () => {
    const { getContext, onFinish, store } = acceptSurvey()
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()).toEqual([])
    expect(screen.getByText('submit')).toBeDisabled()
    act(() => getContext().dispatch({ type: 'continue' }))
    expect(store.getActions()).toEqual([])
    fireEvent.press(screen.getByText('Reading'))
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()).toHaveLength(1)
    expect(store.getActions()[0]).toMatchObject({
      type: 'ANSWER_SURVEY',
      payload: { questions: [{ questionId: 'first', answer: 'Reading' }] },
    })
    fireEvent.press(screen.getByText('end'))
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('skips a question after consent and records only the next answer', () => {
    const { onFinish, store } = acceptSurvey([
      question,
      { ...question, id: 'second', question: 'Next?' },
    ])
    fireEvent.press(screen.getByText('skip'))
    expect(screen.getByText('Next?')).toBeTruthy()
    expect(onFinish).not.toHaveBeenCalled()
    expect(store.getActions()).toEqual([])
    fireEvent.press(screen.getByText('Drawing'))
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()[0].payload.questions).toMatchObject([
      { questionId: 'second', answer: 'Drawing' },
    ])
  })

  it('allows skipping the only question without submitting an empty survey', () => {
    const { onFinish, store } = acceptSurvey()
    fireEvent.press(screen.getByText('skip'))
    expect(onFinish).toHaveBeenCalledTimes(1)
    expect(store.getActions()).toEqual([])
  })

  it('asks before submitting earlier answers when the last question is skipped', () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {})
    const { store } = acceptSurvey([question, { ...question, id: 'second', question: 'Next?' }])
    fireEvent.press(screen.getByText('Reading'))
    fireEvent.press(screen.getByText('confirm'))
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()).toEqual([])
    fireEvent.press(screen.getByText('skip'))
    const buttons = alert.mock.calls[0]?.[2]
    alert.mockRestore()
    expect(store.getActions()).toEqual([])
    expect(buttons?.[0]).toMatchObject({ text: 'cancel', style: 'cancel' })
    expect(buttons?.[1].text).toBe('submit')
    act(() => buttons?.[1].onPress?.())
    expect(store.getActions()[0].payload.questions).toMatchObject([
      { questionId: 'first', answer: 'Reading' },
    ])
  })

  it('requires non-blank text for a free-text answer', () => {
    const { store } = acceptSurvey([{ ...question, is_multiple: false, options: [] }])
    const input = screen.getByDisplayValue('')
    fireEvent.changeText(input, '   ')
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()).toEqual([])
    expect(screen.getByHintText('type_answer_placeholder')).toBeDisabled()
    fireEvent.changeText(input, 'Reading')
    fireEvent.press(screen.getByText('submit'))
    expect(store.getActions()[0].payload.questions).toMatchObject([{ answer: 'Reading' }])
  })
})

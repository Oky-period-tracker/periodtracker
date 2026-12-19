import React from 'react'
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
    fireEvent.press(screen.getByText('Yes'))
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
    const { onFinish, store } = renderSurvey()
    fireEvent.press(screen.getByText('Yes'))
    fireEvent.press(screen.getByText('confirm'))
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
})

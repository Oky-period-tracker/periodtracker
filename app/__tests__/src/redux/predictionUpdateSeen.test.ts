import { REHYDRATE } from 'redux-persist'
import { appReducer } from '../../../src/redux/reducers/appReducer'
import { setOnboardingPending, setPredictionUpdateSeen } from '../../../src/redux/actions'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const reduce = (...actions: any[]) => actions.reduce((s, a) => appReducer(s, a), undefined)
const saved = (app: object) => ({ type: REHYDRATE, payload: { app } })

describe('who sees the prediction pop-up', () => {
  it('an account from before the update: once', () => {
    const before = reduce(saved({ locale: 'en', onboardingPending: false }))
    expect(before.predictionUpdateSeen).toBe(false)
    const after = appReducer(before, setPredictionUpdateSeen())
    expect(after.predictionUpdateSeen).toBe(true)
    expect(reduce(saved(after)).predictionUpdateSeen).toBe(true)
  })

  it('a new account: never, also after onboarding', () => {
    const state = reduce(setOnboardingPending(true), setOnboardingPending(false))
    expect(state.predictionUpdateSeen).toBe(true)
  })
})

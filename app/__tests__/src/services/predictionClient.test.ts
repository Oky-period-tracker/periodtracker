import axios from 'axios'
import { createHttpClient } from '../../../src/services/HttpClient'

jest.mock('axios')

describe('getPeriodCycles (v2)', () => {
  it('reads the prediction when axios returns the body as an unparsed string', async () => {
    const body = { prediction: { predicted_cycle_length: 28, display_lower_bound: 25, display_upper_bound: 31, should_use_baseline: true, n_samples_trained: 5 } }
    ;(axios.post as jest.Mock).mockResolvedValue({ data: JSON.stringify(body) })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    const result = await client.getPeriodCycles({ user_id: 'u' } as never)
    expect(result.predictedCycleLength).toBe(28)
    expect(result.serverRange).toEqual({ mean: 28, lower: 25, upper: 31, useBaseline: true, samplesTrained: 5 })
  })

  it('sends only her completed cycles: no v1 padding, and not her current cycle (the last entry)', async () => {
    ;(axios.post as jest.Mock).mockResolvedValue({ data: { prediction: { predicted_cycle_length: 30 } } })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    await client.getPeriodCycles({
      user_id: 'u',
      age: 15,
      cycle_lengths: [0, 0, 0, 0, 0, 0, 0, 29, 31, 30],
      period_lengths: [0, 0, 0, 0, 0, 0, 0, 5, 4, 5],
    })
    const sent = (axios.post as jest.Mock).mock.calls.at(-1)[1]
    expect(sent.cycle_history).toEqual([29, 31])
    expect(sent.period_history).toEqual([5, 4])
  })

  it('keeps each cycle paired with its own period length when one of them is not positive', async () => {
    ;(axios.post as jest.Mock).mockResolvedValue({ data: { prediction: { predicted_cycle_length: 30 } } })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    await client.getPeriodCycles({
      user_id: 'u',
      age: 15,
      cycle_lengths: [0, 0, 0, 0, 0, 0, 29, 33, 31, 30],
      period_lengths: [0, 0, 0, 0, 0, 0, 5, 0, 4, 5],
    })
    const sent = (axios.post as jest.Mock).mock.calls.at(-1)[1]
    expect(sent.cycle_history).toEqual([29, 31])
    expect(sent.period_history).toEqual([5, 4])
  })

  it('sends her onboarding answer', async () => {
    ;(axios.post as jest.Mock).mockResolvedValue({ data: { prediction: { predicted_cycle_length: 30 } } })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    await client.getPeriodCycles({ user_id: 'u', age: 15, cycle_lengths: [], period_lengths: [], onboarding_cycle_length: 35 })
    expect((axios.post as jest.Mock).mock.calls.at(-1)[1].onboarding_cycle_length).toBe(35)
  })

  it('at sign-up sends no history: the onboarding answer is not a completed cycle', async () => {
    ;(axios.post as jest.Mock).mockResolvedValue({ data: { prediction: { predicted_cycle_length: 35 } } })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    await client.getPeriodCycles({
      user_id: 'u', age: 15,
      cycle_lengths: [0, 0, 0, 0, 0, 0, 0, 0, 0, 35],
      period_lengths: [0, 0, 0, 0, 0, 0, 0, 0, 0, 5],
      onboarding_cycle_length: 35,
    })
    const sent = (axios.post as jest.Mock).mock.calls.at(-1)[1]
    expect(sent.cycle_history).toEqual([])
    expect(sent.period_history).toEqual([])
    expect(sent.onboarding_cycle_length).toBe(35)
  })

  it('flags a range the server had to cap, so the calendar shows the message (4.4)', async () => {
    const prediction = {
      predicted_cycle_length: 30, display_lower_bound: 27, display_upper_bound: 33, should_use_baseline: false, n_samples_trained: 6,
      own_prediction: { display_lower_bound: 25, display_upper_bound: 35, display_cap_reached: true },
    }
    ;(axios.post as jest.Mock).mockResolvedValue({ data: { prediction } })
    const client = createHttpClient('', '', { predictionEndpoint: 'http://x', predictionEngineVersion: 'v2' })
    const result = await client.getPeriodCycles({ user_id: 'u' } as never)
    expect(result.serverRange).toMatchObject({ mean: 30, lower: 27, upper: 33, capReached: true })
  })
})


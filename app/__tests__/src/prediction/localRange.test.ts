import { intervalWeight, localRange, weightedMean } from '../../../src/prediction/localRange'

describe('localRange (the phone calculates for itself)', () => {
  it('no cycles yet: the generic ± 3', () => {
    expect(localRange(28, [])).toEqual({ cycle: { mean: 28, lower: 25, upper: 31 } })
  })

  it('one cycle: still the generic spread', () => {
    expect(localRange(30, [30])).toEqual({ cycle: { mean: 30, lower: 27, upper: 33 } })
  })

  it('regular cycles narrow the range', () => {
    const r = localRange(29, [29, 29, 29, 29, 29, 29])
    // variance (6 * 0 + 3 * 9) / 9 = 3 -> sd 1.73
    expect(r.cycle!.upper - 29).toBeCloseTo(Math.sqrt(3))
  })

  it('three or more cycles that vary too much: the message instead of a range', () => {
    expect(localRange(30, [24, 36, 26, 38])).toEqual({ cycle: null, irregular: true })
  })

  it('fewer than three cycles that vary a lot: the generic range, capped at ± 3', () => {
    expect(localRange(30, [22, 38])).toEqual({ cycle: { mean: 30, lower: 27, upper: 33 } })
  })
})

describe('Annex A weights on the phone (same table as the server)', () => {
  it.each([
    [13, 0.05, 1], [14, 0.3, 0.5], [20, 0.3, 0.5], [21, 1, 0], [45, 1, 0],
    [46, 0.5, 0.5], [60, 0.5, 0.5], [61, 0.2, 1], [90, 0.2, 1], [91, 0.05, 0.5],
  ])('%i days: weight %f, extra uncertainty %f', (length, weight, bump) => {
    expect(intervalWeight(length)).toEqual({ weight, bump })
  })

  it('a long gap barely pulls her average, and a short cycle is no longer replaced by 28', () => {
    expect(weightedMean([28, 28, 28, 95])).toBeCloseTo((84 + 0.05 * 95) / 3.05)
    expect(weightedMean([30, 30, 12])).toBeCloseTo((60 + 0.05 * 12) / 2.05)
    expect(weightedMean([])).toBeNull()
  })

  it('an unusual cycle in her window widens the range', () => {
    const regular = localRange(28, [28, 28, 28, 28, 28])
    const withShort = localRange(28, [28, 28, 28, 28, 28, 13])
    expect(withShort.cycle!.upper - 28).toBeGreaterThan(regular.cycle!.upper - 28)
    expect(withShort.cycle!.upper - 28).toBeLessThanOrEqual(3)
  })

  it('a long gap among regular cycles is too uncertain: the message', () => {
    expect(localRange(28, [28, 29, 28, 29, 50])).toEqual({ cycle: null, irregular: true })
  })

  it('the mean is clipped to 14-90 days', () => {
    expect(localRange(95, []).cycle).toEqual({ mean: 90, lower: 87, upper: 90 })
    expect(localRange(10, []).cycle).toEqual({ mean: 14, lower: 14, upper: 17 })
  })
})

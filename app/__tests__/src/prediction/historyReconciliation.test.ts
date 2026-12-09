import moment from 'moment'
import {
  detectPeriodClusters,
  shouldReconcileHistory,
  buildPredictionFromVerifiedDates,
  reconcileHistoryWithVerifiedDates,
} from '../../../src/prediction/historyReconciliation'

type VerifiedDates = Record<string, { periodDay: boolean }>

function makePeriods(options: {
  firstStart: string
  cycles: number
  cycleLength: number
  periodLength: number
}): VerifiedDates {
  const { firstStart, cycles, cycleLength, periodLength } = options
  const dates: VerifiedDates = {}
  const start = moment(firstStart, 'YYYYMMDD')
  for (let c = 0; c < cycles; c++) {
    const cycleStart = start.clone().add(c * cycleLength, 'days')
    for (let d = 0; d < periodLength; d++) {
      dates[cycleStart.clone().add(d, 'days').format('YYYYMMDD')] = { periodDay: true }
    }
  }
  return dates
}

describe('detectPeriodClusters', () => {
  it('returns nothing for empty input', () => {
    expect(detectPeriodClusters(undefined)).toEqual([])
    expect(detectPeriodClusters({})).toEqual([])
  })

  it('ignores periodDay false entries', () => {
    expect(detectPeriodClusters({ '20250101': { periodDay: false } })).toEqual([])
  })

  it('merges a 1 day intra-period gap into one cluster', () => {
    const clusters = detectPeriodClusters({
      '20250101': { periodDay: true },
      // 20250102 missing
      '20250103': { periodDay: true },
    })
    expect(clusters).toHaveLength(1)
    expect(clusters[0].length).toBe(3)
  })

  it('counts 1 and 5 Jan as one period, 1 and 6 Jan as two', () => {
    const day = { periodDay: true, utcDateTime: '' }
    const one = detectPeriodClusters({ '20250101': day, '20250105': day })
    expect(one).toHaveLength(1)
    expect(one[0].length).toBe(5)
    const two = detectPeriodClusters({ '20250101': day, '20250106': day })
    expect(two).toHaveLength(2)
  })

  it('splits clusters when the gap exceeds the threshold', () => {
    const verified = makePeriods({
      firstStart: '20250101',
      cycles: 3,
      cycleLength: 28,
      periodLength: 4,
    })
    const clusters = detectPeriodClusters(verified)
    expect(clusters).toHaveLength(3)
    expect(clusters.every((c) => c.length === 4)).toBe(true)
  })
})

describe('shouldReconcileHistory and reconcileHistoryWithVerifiedDates', () => {
  it('does nothing when history already matches the verified dates', () => {
    const verified = makePeriods({
      firstStart: '20260101',
      cycles: 3,
      cycleLength: 28,
      periodLength: 4,
    })
    const matchingState = {
      isActive: true,
      currentCycle: {
        startDate: moment('20260225', 'YYYYMMDD').toISOString(),
        periodLength: 4,
        cycleLength: 28,
      },
      smartPrediction: {
        circularPeriodLength: [],
        circularCycleLength: [],
        smaPeriodLength: 4,
        smaCycleLength: 28,
      },
      futurePredictionStatus: true,
      history: [{}, {}],
      actualCurrentStartDate: null,
    }
    expect(shouldReconcileHistory(matchingState, verified)).toBe(false)
    expect(reconcileHistoryWithVerifiedDates(matchingState, verified)).toBeNull()
  })

  it('rebuilds the missing cycles when history is sparse', () => {
    const verified = makePeriods({
      firstStart: '20250101',
      cycles: 12,
      cycleLength: 30,
      periodLength: 5,
    })
    const sparseState = {
      isActive: true,
      currentCycle: {
        startDate: moment('20251127', 'YYYYMMDD').toISOString(),
        periodLength: 5,
        cycleLength: 30,
      },
      smartPrediction: {
        circularPeriodLength: [],
        circularCycleLength: [],
        smaPeriodLength: 5,
        smaCycleLength: 30,
        onboardingCycleLength: 35,
      },
      futurePredictionStatus: true,
      history: [],
      actualCurrentStartDate: null,
    }
    expect(shouldReconcileHistory(sparseState, verified)).toBe(true)
    expect(
      reconcileHistoryWithVerifiedDates(
        { ...sparseState, smartPrediction: { ...sparseState.smartPrediction, learnedFrom: '2025-10-28:30' } },
        verified,
      )?.smartPrediction.learnedFrom,
    ).toBe('2025-10-28:30')
    // Saved before learnedFrom existed: fall back to the cycles the last answer was based on
    const range = { mean: 30, lower: 27, upper: 33, useBaseline: false, samplesTrained: 4, basedOn: ['2025-10-28:30'] }
    expect(
      reconcileHistoryWithVerifiedDates(
        { ...sparseState, smartPrediction: { ...sparseState.smartPrediction, serverRange: range } },
        verified,
      )?.smartPrediction.learnedFrom,
    ).toBe('2025-10-28:30')

    const rebuilt = reconcileHistoryWithVerifiedDates(sparseState, verified)
    expect(rebuilt).not.toBeNull()
    expect(rebuilt?.smartPrediction.onboardingCycleLength).toBe(35)
    if (!rebuilt) return
    expect(rebuilt.history).toHaveLength(11)
    expect(rebuilt.currentCycle.startDate.format('YYYYMMDD')).toBe('20251127')
    expect(rebuilt.currentCycle.periodLength).toBe(5)
    expect(rebuilt.history[0].cycleStartDate.format('YYYYMMDD')).toBe('20251028')
    expect(rebuilt.history[rebuilt.history.length - 1].cycleStartDate.format('YYYYMMDD')).toBe(
      '20250101',
    )
  })

  it('does not rebuild with fewer than two clusters', () => {
    const verified = { '20250101': { periodDay: true }, '20250102': { periodDay: true } }
    expect(buildPredictionFromVerifiedDates(verified)).toBeNull()
  })

  it('averages her last six cycles weighted by Annex A, so a long gap barely moves it', () => {
    // Period starts 1 Jan, 29 Jan, 26 Feb and 6 Jun: cycles of 28, 28 and 100 days
    const verified = Object.fromEntries(
      ['20260101', '20260129', '20260226', '20260606'].map((d) => [d, { periodDay: true, utcDateTime: '' }]),
    )
    const rebuilt = buildPredictionFromVerifiedDates(verified)
    // (28 + 28 + 0.05 * 100) / 2.05 = 29.8; the plain average would be 52
    expect(rebuilt?.smartPrediction.smaCycleLength).toBe(30)
  })

  it('preserves engine flags from the existing state', () => {
    const verified = makePeriods({
      firstStart: '20260101',
      cycles: 3,
      cycleLength: 28,
      periodLength: 3,
    })
    const rebuilt = buildPredictionFromVerifiedDates(verified, {
      isActive: true,
      futurePredictionStatus: false,
      actualCurrentStartDate: { foo: 'bar' },
    })
    expect(rebuilt).not.toBeNull()
    if (!rebuilt) return
    expect(rebuilt.futurePredictionStatus).toBe(false)
    expect(rebuilt.actualCurrentStartDate).toEqual({ foo: 'bar' })
  })
})

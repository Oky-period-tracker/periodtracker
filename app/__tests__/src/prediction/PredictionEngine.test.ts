import moment from 'moment'
import { PredictionEngine } from '../../../src/prediction/PredictionEngine'
import { PredictionState } from '../../../src/prediction/PredictionState'

describe('PredictionEngine - cycle length rounding', () => {
  it('rounds a non-integer smaCycleLength (e.g. Bayesian posterior mean) to a whole number', () => {
    const state = PredictionState.fromData({
      isActive: true,
      startDate: moment().startOf('day').subtract(40, 'days'),
      periodLength: 5,
      cycleLength: 28,
      smaCycleLength: 28.437291, // non-integer, as returned by the prediction API
      smaPeriodLength: 5.1,
      history: [],
    })
    const engine = PredictionEngine.fromState(state)

    // Move far enough into the future that predictDay uses smartPrediction values
    const futureDay = moment().startOf('day').add(60, 'days')
    const info = engine.predictDay(futureDay)

    expect(Number.isInteger(info.cycleLength)).toBe(true)
    expect(Number.isInteger(info.periodLength)).toBe(true)
  })

  it('rounds non-integer history entry lengths when looking up a history day', () => {
    const state = PredictionState.fromData({
      isActive: true,
      startDate: moment().startOf('day'),
      periodLength: 5,
      cycleLength: 28,
      smaCycleLength: 28,
      smaPeriodLength: 5,
      history: [
        {
          cycleStartDate: moment().startOf('day').subtract(30, 'days'),
          cycleEndDate: moment().startOf('day').subtract(3, 'days'),
          periodLength: 4.6,
          cycleLength: 27.2,
        },
      ],
    })
    const engine = PredictionEngine.fromState(state)

    const historyDay = moment()
      .startOf('day')
      .subtract(29, 'days')
    const info = engine.predictDay(historyDay)

    expect(Number.isInteger(info.cycleLength)).toBe(true)
    expect(Number.isInteger(info.periodLength)).toBe(true)
  })
})

describe('PredictionEngine - crash safety on sparse/edge-case history', () => {
  it('does not throw when adjusting history start date with an empty history array', () => {
    const state = PredictionState.fromData({
      isActive: true,
      startDate: moment().startOf('day'),
      periodLength: 5,
      cycleLength: 28,
      history: [], // no history yet - this used to crash on history[-1]
    })
    const engine = PredictionEngine.fromState(state)

    const inputDay = moment().startOf('day').subtract(90, 'days')

    expect(() => {
      engine.userInputDispatch({
        type: 'history-start-adjust',
        inputDay,
        errorCallBack: () => null,
        getPredictedCycles: () => null,
      })
    }).not.toThrow()
  })

  it('calls errorCallBack instead of crashing when history is empty', () => {
    const state = PredictionState.fromData({
      isActive: true,
      startDate: moment().startOf('day'),
      periodLength: 5,
      cycleLength: 28,
      history: [],
    })
    const engine = PredictionEngine.fromState(state)
    const errorCallBack = jest.fn()

    engine.userInputDispatch({
      type: 'history-start-adjust',
      inputDay: moment().startOf('day').subtract(90, 'days'),
      errorCallBack,
      getPredictedCycles: () => null,
    })

    expect(errorCallBack).toHaveBeenCalledWith('too_far_behind')
  })

  it('rolls back to the previous state and reports an error if a handler throws unexpectedly', () => {
    const state = PredictionState.fromData({
      isActive: true,
      startDate: moment().startOf('day'),
      periodLength: 5,
      cycleLength: 28,
      history: [],
    })
    const engine = PredictionEngine.fromState(state)
    const errorCallBack = jest.fn()

    // Force an internal handler to throw to verify the dispatch-level safety net
    // catches it, rolls back state, and reports an error instead of crashing.
    const engineWithPrivateAccess = engine as unknown as {
      _adjustCurrentStartDateHandler: () => void
    }
    const originalHandler = engineWithPrivateAccess._adjustCurrentStartDateHandler
    engineWithPrivateAccess._adjustCurrentStartDateHandler = () => {
      throw new Error('simulated unexpected failure')
    }

    expect(() => {
      engine.userInputDispatch({
        type: 'current-start-adjust',
        inputDay: moment().startOf('day'),
        errorCallBack,
        getPredictedCycles: () => null,
      })
    }).not.toThrow()

    expect(errorCallBack).toHaveBeenCalledWith('something_went_wrong')

    engineWithPrivateAccess._adjustCurrentStartDateHandler = originalHandler
  })
})

describe('PredictionEngine - calculateStatusForDateRange', () => {
  it('marks verified period days correctly using the optimized O(1) lookup', () => {
    const startDate = moment().startOf('day').subtract(10, 'days')
    const state = PredictionState.fromData({
      isActive: true,
      startDate,
      periodLength: 5,
      cycleLength: 28,
      history: [],
    })
    const engine = PredictionEngine.fromState(state)

    // verifiedPeriodsData is keyed by YYYYMMDD (toShortISO format, no dashes)
    const verifiedDateMoment = startDate.clone().add(1, 'days')
    const verifiedDateKey = verifiedDateMoment.format('YYYYMMDD')
    const verifiedPeriodsData = {
      [verifiedDateKey]: { periodDay: true },
    }

    const markedDates = engine.calculateStatusForDateRange(
      startDate,
      startDate.clone().add(5, 'days'),
      verifiedPeriodsData,
      true,
    )

    const displayKey = verifiedDateMoment.format('YYYY-MM-DD')
    expect(markedDates[displayKey]).toBeDefined()
    expect(markedDates[displayKey].selectedColor).toBe('#E3629B') // verified onPeriod color
  })

  it('does not mark a date as verified when it is absent from verifiedPeriodsData', () => {
    const startDate = moment().startOf('day').subtract(10, 'days')
    const state = PredictionState.fromData({
      isActive: true,
      startDate,
      periodLength: 5,
      cycleLength: 28,
      history: [],
    })
    const engine = PredictionEngine.fromState(state)

    const markedDates = engine.calculateStatusForDateRange(
      startDate,
      startDate.clone().add(5, 'days'),
      {},
      true,
    )

    const dayOne = startDate.clone().add(1, 'days').format('YYYY-MM-DD')
    // onPeriod but not verified -> the "unverified" marker style
    expect(markedDates[dayOne].selectedColor).toBe('#fff')
  })
})

describe('PredictionEngine - late period', () => {
  afterEach(() => jest.useRealTimers())

  // Period started Sep 20 (28-day cycles) and today is Oct 23: the engine has
  // already started a new cycle by itself on the predicted day, Oct 18.
  function lateEngine() {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-23T12:00:00'))
    const state = PredictionState.fromData({
      startDate: moment('2026-09-20'),
      periodLength: 5,
      cycleLength: 28,
      smaCycleLength: 28,
      smaPeriodLength: 5,
      history: [],
    })
    return PredictionEngine.fromState(PredictionState.fromJSON(state.toJSON()))
  }

  it('marks a cycle it started by itself, and keeps the mark across a save and restore', () => {
    const state = lateEngine().getPredictorState()
    expect(state.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-18')
    expect(state.currentCycle.autoStarted).toBe(true)
    expect(PredictionState.fromJSON(state.toJSON()).currentCycle.autoStarted).toBe(true)
  })

  it('replaces the made-up start with the confirmed one and records the real cycle length', () => {
    const engine = lateEngine()
    const getPredictedCycles = jest.fn()
    engine.userInputDispatch({
      type: 'confirm-late-start',
      inputDay: moment('2026-10-23'),
      getPredictedCycles,
    })

    const state = engine.getPredictorState()
    expect(state.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-23')
    expect(state.currentCycle.autoStarted).toBeFalsy()
    expect(state.history).toHaveLength(1)
    expect(state.history[0].cycleStartDate.format('YYYY-MM-DD')).toBe('2026-09-20')
    expect(state.history[0].cycleLength).toBe(33)
    expect(state.smartPrediction.circularCycleLength.toarray()).toEqual([33])
    expect(getPredictedCycles).toHaveBeenCalledWith(true)
  })

  it('starts the real cycle when no made-up cycle is left in her history', () => {
    const engine = lateEngine()
    engine.getPredictorState().history = []
    engine.userInputDispatch({ type: 'confirm-late-start', inputDay: moment('2026-10-23') })
    expect(engine.getPredictorState().currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-23')
  })

  it('clears the mark when she undoes the made-up start, so a later tap cannot merge real cycles', () => {
    const engine = lateEngine()
    engine.userInputDispatch({
      type: 'current-start-adjust',
      inputDay: moment('2026-10-18'),
      getPredictedCycles: jest.fn(),
    })
    const state = engine.getPredictorState()
    expect(state.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-09-20')
    expect(state.currentCycle.autoStarted).toBe(false)
  })

  it('keeps the mark after an edit that does not move her current start', () => {
    const engine = lateEngine()
    engine.userInputDispatch({
      type: 'history-start-adjust',
      inputDay: moment('2026-09-21'),
      getPredictedCycles: jest.fn(),
    })
    const state = engine.getPredictorState()
    expect(state.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-18')
    expect(state.currentCycle.autoStarted).toBe(true)
  })

  it('still confirms the late start when the six-cycle buffers were emptied since', () => {
    const engine = lateEngine()
    const empty = PredictionState.fromData({ startDate: moment('2026-10-18'), history: [] })
    const { smartPrediction } = engine.getPredictorState()
    smartPrediction.circularCycleLength = empty.smartPrediction.circularCycleLength
    smartPrediction.circularPeriodLength = empty.smartPrediction.circularPeriodLength
    engine.userInputDispatch({ type: 'confirm-late-start', inputDay: moment('2026-10-23') })

    const state = engine.getPredictorState()
    expect(state.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-23')
    expect(state.history[0].cycleLength).toBe(33)
  })
})

describe('PredictionEngine - asking for a new prediction after an edit', () => {
  afterEach(() => jest.useRealTimers())

  function engineWithHistory() {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-28T12:00:00'))
    const state = PredictionState.fromData({
      startDate: moment('2026-10-28'),
      periodLength: 5,
      cycleLength: 30,
      smaCycleLength: 30,
      history: [
        {
          cycleStartDate: moment('2026-09-25'),
          cycleEndDate: moment('2026-10-27'),
          periodLength: 5,
          cycleLength: 33,
        },
      ],
    })
    return PredictionEngine.fromState(state)
  }

  it('asks once when an edit moves her cycle start, even if the handler did not', () => {
    const engine = engineWithHistory()
    const getPredictedCycles = jest.fn()
    engine.userInputDispatch({
      type: 'current-start-adjust',
      inputDay: moment('2026-10-26'),
      getPredictedCycles,
    })

    expect(engine.getPredictorState().currentCycle.startDate.format('YYYY-MM-DD')).toBe(
      '2026-10-26',
    )
    expect(getPredictedCycles).toHaveBeenCalledTimes(1)
    expect(getPredictedCycles).toHaveBeenCalledWith(true)
  })

  it('shortens the previous cycle when her current start moves earlier', () => {
    const engine = engineWithHistory()
    engine.userInputDispatch({ type: 'current-start-adjust', inputDay: moment('2026-10-26') })

    const previous = engine.getPredictorState().history[0]
    expect(previous.cycleLength).toBe(31)
    expect(previous.cycleEndDate.format('YYYY-MM-DD')).toBe('2026-10-25')
  })

  it('does not ask when nothing about her cycles changed', () => {
    const engine = engineWithHistory()
    const getPredictedCycles = jest.fn()
    engine.userInputDispatch({
      type: 'future-start-adjust',
      inputDay: moment('2026-10-29'),
      getPredictedCycles,
    })

    expect(getPredictedCycles).not.toHaveBeenCalled()
  })
})

describe('PredictionEngine - marking a day shortly after her period', () => {
  afterEach(() => jest.useRealTimers())

  // Her current period is 1 Oct only; her previous cycle started on 1 Sep (period 1 Sep only)
  function engine() {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-10T12:00:00'))
    return PredictionEngine.fromState(
      PredictionState.fromData({
        startDate: moment('2026-10-01'),
        periodLength: 1,
        cycleLength: 30,
        smaCycleLength: 30,
        history: [
          {
            cycleStartDate: moment('2026-09-01'),
            cycleEndDate: moment('2026-09-30'),
            periodLength: 1,
            cycleLength: 30,
          },
        ],
      }),
    )
  }
  const mark = (e: PredictionEngine, type: string, day: string) =>
    e.userInputDispatch({ type, inputDay: moment(day) })

  it('counts 1 and 5 Oct as one period', () => {
    const e = engine()
    mark(e, 'adjust-mens-end', '2026-10-05')
    const s = e.getPredictorState()
    expect(s.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-01')
    expect(s.currentCycle.periodLength).toBe(5)
    expect(s.history).toHaveLength(1)
  })

  it('starts a new cycle on 6 Oct', () => {
    const e = engine()
    mark(e, 'adjust-mens-end', '2026-10-06')
    const s = e.getPredictorState()
    expect(s.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-06')
    expect(s.history).toHaveLength(2)
  })

  it('counts 1 and 5 Sep as one period in her previous cycle', () => {
    const e = engine()
    mark(e, 'add-new-cycle-history', '2026-09-05')
    const s = e.getPredictorState()
    expect(s.history).toHaveLength(1)
    expect(s.history[0].periodLength).toBe(5)
    expect(s.currentCycle.startDate.format('YYYY-MM-DD')).toBe('2026-10-01')
  })

  it('starts a new cycle on 6 Sep in her previous cycle', () => {
    const e = engine()
    mark(e, 'add-new-cycle-history', '2026-09-06')
    const s = e.getPredictorState()
    expect(s.history).toHaveLength(2)
    expect(s.history[0].cycleStartDate.format('YYYY-MM-DD')).toBe('2026-09-06')
  })
})

describe('PredictionEngine - six-cycle buffer (Annex A)', () => {
  afterEach(() => jest.useRealTimers())

  it('keeps a short cycle as it was instead of replacing it with 28, and weights her average', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-20T12:00:00'))
    const state = PredictionState.fromData({
      startDate: moment('2026-10-01'),
      periodLength: 5,
      cycleLength: 14,
      smaCycleLength: 30,
      history: [],
    })
    ;[30, 32].forEach((v) => state.smartPrediction.circularCycleLength.push(v))
    // The engine starts her next cycle by itself on the predicted day, 15 Oct
    const s = PredictionEngine.fromState(PredictionState.fromJSON(state.toJSON())).getPredictorState()
    expect(s.smartPrediction.circularCycleLength.toarray()).toEqual([30, 32, 14])
    // (30 + 32 + 0.3 * 14) / 2.3 = 28.8
    expect(s.smartPrediction.smaCycleLength).toBe(29)
  })
})

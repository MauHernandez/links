import { describe, expect, it } from 'vitest'
import { buildDayList, createInitialState } from './grid'

describe('createInitialState — first run', () => {
  it('fixes the Start Date to the injected current date', () => {
    const state = createInitialState('2026-03-10')
    expect(state.startDate).toBe('2026-03-10')
  })

  it('seeds exactly three placeholder Habits with stable, distinct ids', () => {
    const state = createInitialState('2026-03-10')
    expect(state.habits).toHaveLength(3)
    const ids = state.habits.map((habit) => habit.id)
    expect(new Set(ids).size).toBe(3)
  })

  it('starts with no Links', () => {
    const state = createInitialState('2026-03-10')
    expect(state.links).toEqual([])
  })
})

describe('buildDayList — Day ordering and Start Date', () => {
  it('starts the Day list at the Start Date', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 3,
    })

    expect(days[0].date).toBe('2026-01-01')
  })

  it('orders Days forward by one calendar day, with no gaps', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 2,
    })

    const dates = days.map((day) => day.date)
    // Start Date (Jan 1) through Today (Jan 5) plus a 2-Day future buffer.
    expect(dates).toEqual([
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
      '2026-01-05',
      '2026-01-06',
      '2026-01-07',
    ])
  })

  it('crosses month boundaries correctly', () => {
    const days = buildDayList({
      startDate: '2026-01-30',
      today: '2026-01-31',
      futureBuffer: 2,
    })

    expect(days.map((day) => day.date)).toEqual([
      '2026-01-30',
      '2026-01-31',
      '2026-02-01',
      '2026-02-02',
    ])
  })
})

describe('buildDayList — completable vs Future Day classification', () => {
  const byDate = (days: ReturnType<typeof buildDayList>, date: string) =>
    days.find((day) => day.date === date)!

  it('classifies every Day from the Start Date up to and including Today as completable (backfill)', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 3,
    })

    // Jan 1 start, "today" = Jan 5 -> Days 1-5 all completable.
    for (const date of [
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
      '2026-01-05',
    ]) {
      expect(byDate(days, date).classification).toBe('completable')
    }
  })

  it('classifies every Day after Today as a locked Future Day', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 3,
    })

    for (const date of ['2026-01-06', '2026-01-07', '2026-01-08']) {
      expect(byDate(days, date).classification).toBe('future')
    }
  })

  it('marks exactly the Day matching Today as Today, and it is completable', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 3,
    })

    const todays = days.filter((day) => day.isToday)
    expect(todays).toHaveLength(1)
    expect(todays[0].date).toBe('2026-01-05')
    expect(todays[0].classification).toBe('completable')
  })

  it('exposes exactly futureBuffer locked Future Days below Today', () => {
    const days = buildDayList({
      startDate: '2026-01-01',
      today: '2026-01-05',
      futureBuffer: 3,
    })

    expect(days.filter((day) => day.classification === 'future')).toHaveLength(3)
  })

  it('treats a Start Date equal to Today as a single completable Day plus the buffer', () => {
    const days = buildDayList({
      startDate: '2026-01-05',
      today: '2026-01-05',
      futureBuffer: 2,
    })

    expect(days[0]).toMatchObject({
      date: '2026-01-05',
      classification: 'completable',
      isToday: true,
      isStartDate: true,
    })
    expect(days.filter((day) => day.classification === 'future')).toHaveLength(2)
  })
})

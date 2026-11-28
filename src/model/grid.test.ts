import { describe, expect, it } from 'vitest'
import {
  addHabit,
  breakLink,
  buildDayList,
  createInitialState,
  isLinked,
  isPerfectDay,
  linkCount,
  makeLink,
  removeHabit,
  renameHabit,
  toggleLink,
} from './grid'

const hasLink = (
  state: ReturnType<typeof createInitialState>,
  habitId: string,
  date: string,
) => isLinked(state, habitId, date)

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

describe('makeLink / breakLink — making and breaking Links', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [],
  })

  it('makes a Link on a completable Day (Today)', () => {
    const next = makeLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-05',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-1', '2026-01-05')).toBe(true)
  })

  it('backfills: makes a Link on a past completable Day', () => {
    // Start Date Jan 1, today Jan 5 -> Jan 2 is a past completable Day.
    const next = makeLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-02',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-1', '2026-01-02')).toBe(true)
  })

  it('rejects making a Link on a Future Day and leaves state unchanged', () => {
    const before = base()
    const next = makeLink(before, {
      habitId: 'habit-1',
      date: '2026-01-06',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-1', '2026-01-06')).toBe(false)
    expect(next.links).toEqual(before.links)
  })

  it('does not read the clock: Start Date itself is completable and Linkable', () => {
    const next = makeLink(base(), {
      habitId: 'habit-2',
      date: '2026-01-01',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-2', '2026-01-01')).toBe(true)
  })

  it('rejects a Link before the Start Date and leaves state unchanged', () => {
    const before = base()
    const next = makeLink(before, {
      habitId: 'habit-1',
      date: '2025-12-31',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-1', '2025-12-31')).toBe(false)
    expect(next).toBe(before)
    expect(next.links).toEqual(before.links)
  })

  it('keeps Today itself Linkable at the upper bound', () => {
    const next = makeLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-05',
      today: '2026-01-05',
    })

    expect(hasLink(next, 'habit-1', '2026-01-05')).toBe(true)
  })

  it('breaking an existing Link removes it', () => {
    const made = makeLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-03',
      today: '2026-01-05',
    })

    const broken = breakLink(made, { habitId: 'habit-1', date: '2026-01-03' })

    expect(hasLink(broken, 'habit-1', '2026-01-03')).toBe(false)
  })

  it('is a symmetric toggle: make then break returns to empty', () => {
    const start = base()
    const made = makeLink(start, {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })
    const broken = breakLink(made, { habitId: 'habit-1', date: '2026-01-04' })

    expect(broken.links).toEqual(start.links)
  })

  it('making a Link does not disturb other Links', () => {
    const first = makeLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-02',
      today: '2026-01-05',
    })
    const second = makeLink(first, {
      habitId: 'habit-2',
      date: '2026-01-03',
      today: '2026-01-05',
    })

    expect(hasLink(second, 'habit-1', '2026-01-02')).toBe(true)
    expect(hasLink(second, 'habit-2', '2026-01-03')).toBe(true)
  })

  it('does not treat its input state as mutable', () => {
    const before = base()
    makeLink(before, {
      habitId: 'habit-1',
      date: '2026-01-05',
      today: '2026-01-05',
    })

    expect(before.links).toEqual([])
  })
})

describe('toggleLink — one entry point that makes or breaks', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [{ id: 'habit-1', name: 'gym' }],
    links: [],
  })

  it('makes a Link on an empty cell', () => {
    const next = toggleLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })

    expect(isLinked(next, 'habit-1', '2026-01-04')).toBe(true)
  })

  it('breaks a Link on a filled cell', () => {
    const made = toggleLink(base(), {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })
    const next = toggleLink(made, {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })

    expect(isLinked(next, 'habit-1', '2026-01-04')).toBe(false)
  })

  it('is symmetric: toggle twice returns to the starting state', () => {
    const start = base()
    const once = toggleLink(start, {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })
    const twice = toggleLink(once, {
      habitId: 'habit-1',
      date: '2026-01-04',
      today: '2026-01-05',
    })

    expect(twice.links).toEqual(start.links)
  })

  it('respects the Future-Day bound: a toggle on a Future Day is rejected', () => {
    const before = base()
    const next = toggleLink(before, {
      habitId: 'habit-1',
      date: '2026-01-06',
      today: '2026-01-05',
    })

    expect(isLinked(next, 'habit-1', '2026-01-06')).toBe(false)
    expect(next).toBe(before)
  })

  it('respects the Start-Date bound: a toggle before the Start Date is rejected', () => {
    const before = base()
    const next = toggleLink(before, {
      habitId: 'habit-1',
      date: '2025-12-31',
      today: '2026-01-05',
    })

    expect(isLinked(next, 'habit-1', '2025-12-31')).toBe(false)
    expect(next).toBe(before)
  })
})

describe('isLinked — the shared Link predicate', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [{ id: 'habit-1', name: 'gym' }],
    links: [{ habitId: 'habit-1', date: '2026-01-02' }],
  })

  it('is true for a (Habit, Day) pair that has a Link', () => {
    expect(isLinked(base(), 'habit-1', '2026-01-02')).toBe(true)
  })

  it('is false for a pair with no Link', () => {
    expect(isLinked(base(), 'habit-1', '2026-01-03')).toBe(false)
  })
})

describe('addHabit — adding a Habit column', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [{ habitId: 'habit-1', date: '2026-01-02' }],
  })

  it('appends one more Habit', () => {
    const next = addHabit(base())
    expect(next.habits).toHaveLength(3)
  })

  it('gives the new Habit an empty name ready to rename', () => {
    const next = addHabit(base())
    expect(next.habits[next.habits.length - 1].name).toBe('')
  })

  it('gives the new Habit an id distinct from every existing Habit', () => {
    const next = addHabit(base())
    const ids = next.habits.map((habit) => habit.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keeps ids unique across repeated adds', () => {
    const next = addHabit(addHabit(addHabit(base())))
    const ids = next.habits.map((habit) => habit.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).toHaveLength(5)
  })

  it('leaves existing Habits and their Links untouched', () => {
    const before = base()
    const next = addHabit(before)
    expect(next.habits.slice(0, 2)).toEqual(before.habits)
    expect(next.links).toEqual(before.links)
  })

  it('does not mutate its input state', () => {
    const before = base()
    addHabit(before)
    expect(before.habits).toHaveLength(2)
  })
})

describe('renameHabit — renaming preserves Links', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [
      { habitId: 'habit-1', date: '2026-01-02' },
      { habitId: 'habit-1', date: '2026-01-03' },
      { habitId: 'habit-2', date: '2026-01-02' },
    ],
  })

  it('renames the Habit identified by id', () => {
    const next = renameHabit(base(), { habitId: 'habit-1', name: 'training' })
    expect(next.habits.find((habit) => habit.id === 'habit-1')!.name).toBe(
      'training',
    )
  })

  it('keeps the Habit id stable and independent of the name', () => {
    const next = renameHabit(base(), { habitId: 'habit-1', name: 'training' })
    expect(next.habits.map((habit) => habit.id)).toEqual([
      'habit-1',
      'habit-2',
    ])
  })

  it('preserves all of that Habit’s existing Links', () => {
    const before = base()
    const next = renameHabit(before, { habitId: 'habit-1', name: 'training' })
    expect(next.links).toEqual(before.links)
  })

  it('does not rename any other Habit', () => {
    const next = renameHabit(base(), { habitId: 'habit-1', name: 'training' })
    expect(next.habits.find((habit) => habit.id === 'habit-2')!.name).toBe(
      'study',
    )
  })

  it('does not mutate its input state', () => {
    const before = base()
    renameHabit(before, { habitId: 'habit-1', name: 'training' })
    expect(before.habits.find((habit) => habit.id === 'habit-1')!.name).toBe(
      'gym',
    )
  })
})

describe('removeHabit — removing drops the Habit and its Links', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [
      { habitId: 'habit-1', date: '2026-01-02' },
      { habitId: 'habit-2', date: '2026-01-02' },
      { habitId: 'habit-2', date: '2026-01-03' },
    ],
  })

  it('drops the Habit identified by id', () => {
    const next = removeHabit(base(), { habitId: 'habit-1' })
    expect(next.habits.map((habit) => habit.id)).toEqual(['habit-2'])
  })

  it("drops that Habit's Links", () => {
    const next = removeHabit(base(), { habitId: 'habit-1' })
    expect(
      next.links.some((link) => link.habitId === 'habit-1'),
    ).toBe(false)
  })

  it('leaves the remaining Habits and their Links intact', () => {
    const next = removeHabit(base(), { habitId: 'habit-1' })
    expect(next.links).toEqual([
      { habitId: 'habit-2', date: '2026-01-02' },
      { habitId: 'habit-2', date: '2026-01-03' },
    ])
  })

  it('does not mutate its input state', () => {
    const before = base()
    removeHabit(before, { habitId: 'habit-1' })
    expect(before.habits).toHaveLength(2)
    expect(before.links).toHaveLength(3)
  })
})

describe('linkCount — a Habit’s progress is its count of Links', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [
      { habitId: 'habit-1', date: '2026-01-02' },
      { habitId: 'habit-1', date: '2026-01-03' },
      { habitId: 'habit-2', date: '2026-01-02' },
    ],
  })

  it('counts only the Links made for that Habit', () => {
    expect(linkCount(base(), 'habit-1')).toBe(2)
    expect(linkCount(base(), 'habit-2')).toBe(1)
  })

  it('is zero for a Habit with no Links', () => {
    const state = { ...base(), links: [] }
    expect(linkCount(state, 'habit-1')).toBe(0)
  })

  it('is zero for an unknown Habit id', () => {
    expect(linkCount(base(), 'habit-ghost')).toBe(0)
  })

  it('reflects a newly made Link', () => {
    const next = makeLink(base(), {
      habitId: 'habit-2',
      date: '2026-01-04',
      today: '2026-01-05',
    })
    expect(linkCount(next, 'habit-2')).toBe(2)
  })
})

describe('isPerfectDay — every current Habit Linked on a Day', () => {
  const base = () => ({
    startDate: '2026-01-01',
    habits: [
      { id: 'habit-1', name: 'gym' },
      { id: 'habit-2', name: 'study' },
    ],
    links: [
      { habitId: 'habit-1', date: '2026-01-02' },
      { habitId: 'habit-2', date: '2026-01-02' },
      { habitId: 'habit-1', date: '2026-01-03' },
    ],
  })

  it('is true when every current Habit is Linked on the Day', () => {
    expect(isPerfectDay(base(), '2026-01-02')).toBe(true)
  })

  it('is false when some Habit is not Linked on the Day', () => {
    // Only habit-1 is Linked on Jan 3.
    expect(isPerfectDay(base(), '2026-01-03')).toBe(false)
  })

  it('is false for a Day with no Links at all', () => {
    expect(isPerfectDay(base(), '2026-01-04')).toBe(false)
  })

  it('is false when there are no Habits (an empty grid is never perfect)', () => {
    const state = { startDate: '2026-01-01', habits: [], links: [] }
    expect(isPerfectDay(state, '2026-01-02')).toBe(false)
  })

  it('adding a new Habit can turn a previously perfect Day non-perfect', () => {
    const before = base()
    expect(isPerfectDay(before, '2026-01-02')).toBe(true)

    // The new Habit has no Link on Jan 2, so the Day is no longer perfect.
    const after = addHabit(before)
    expect(isPerfectDay(after, '2026-01-02')).toBe(false)
  })

  it('removing the un-Linked Habit can restore a perfect Day', () => {
    const after = addHabit(base())
    expect(isPerfectDay(after, '2026-01-02')).toBe(false)

    const newHabitId = after.habits[after.habits.length - 1].id
    const restored = removeHabit(after, { habitId: newHabitId })
    expect(isPerfectDay(restored, '2026-01-02')).toBe(true)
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

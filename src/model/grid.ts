// The grid model: the single pure, framework-free seam that owns all domain
// logic for Links. It never reads the clock or storage — the current date
// ("today") is always injected, and state is passed in and returned.

/** A calendar date with no time component, formatted as `YYYY-MM-DD`. */
export type IsoDate = string

/** How a Day relates to Today: it can be completed now, or it is locked ahead. */
export type DayClassification = 'completable' | 'future'

/** A tracked Habit — one editable column. Identity is `id`, never the name. */
export interface Habit {
  /** Stable id independent of the name, so renaming preserves Links. */
  id: string
  name: string
}

/** A made Link: one Habit completed on one Day. Identified by (habitId, date). */
export interface Link {
  habitId: string
  date: IsoDate
}

/** The whole persisted model state. Passed in and returned; never read the clock. */
export interface GridState {
  /** Fixed on first run and never moved afterwards. */
  startDate: IsoDate
  habits: Habit[]
  links: Link[]
}

const PLACEHOLDER_HABIT_COUNT = 3

/**
 * Build the first-run state: the Start Date fixed to the injected current date
 * and three empty placeholder Habits ready to rename, with no Links yet.
 */
export function createInitialState(today: IsoDate): GridState {
  const habits: Habit[] = Array.from(
    { length: PLACEHOLDER_HABIT_COUNT },
    (_, index) => ({ id: `habit-${index + 1}`, name: '' }),
  )
  return { startDate: today, habits, links: [] }
}

export interface MakeLinkArgs {
  /** Which Habit to Link, by stable id. */
  habitId: string
  /** The Day to Link, as `YYYY-MM-DD`. */
  date: IsoDate
  /** The injected current date. Never read from the clock inside the model. */
  today: IsoDate
}

export interface BreakLinkArgs {
  habitId: string
  date: IsoDate
}

function hasLink(state: GridState, habitId: string, date: IsoDate): boolean {
  return state.links.some(
    (link) => link.habitId === habitId && link.date === date,
  )
}

/**
 * Make a Link for a (Habit, Day) pair, returning a new GridState. A Link on a
 * Future Day (Day > injected Today) is rejected: the same state is returned
 * unchanged. Any Day from the Start Date up to and including Today is Linkable
 * (backfill). Already-made Links are left as-is so the operation is idempotent.
 */
export function makeLink(
  state: GridState,
  { habitId, date, today }: MakeLinkArgs,
): GridState {
  const isFutureDay = toEpochDay(date) > toEpochDay(today)
  if (isFutureDay) return state
  if (hasLink(state, habitId, date)) return state
  return { ...state, links: [...state.links, { habitId, date }] }
}

/**
 * Break an existing Link for a (Habit, Day) pair, returning a new GridState.
 * No clock is needed: a Link can always be broken once made. Breaking a Link
 * that was never made leaves the state unchanged.
 */
export function breakLink(
  state: GridState,
  { habitId, date }: BreakLinkArgs,
): GridState {
  if (!hasLink(state, habitId, date)) return state
  return {
    ...state,
    links: state.links.filter(
      (link) => !(link.habitId === habitId && link.date === date),
    ),
  }
}

/**
 * Generate a stable, unique Habit id without reading the clock or any randomness,
 * so the model stays pure and deterministic. Ids follow `habit-<n>`; the next id
 * takes a number one past the highest already in use, so a new Habit never reuses
 * an id (even one freed by a removal) and every id is distinct from the current set.
 */
function nextHabitId(habits: Habit[]): string {
  const highest = habits.reduce((max, habit) => {
    const match = /^habit-(\d+)$/.exec(habit.id)
    if (match === null) return max
    return Math.max(max, Number(match[1]))
  }, 0)
  return `habit-${highest + 1}`
}

/**
 * Add a new Habit column, returning a new GridState. The Habit gets an empty name
 * (ready to rename) and a stable unique id. Existing Habits and all Links are
 * untouched.
 */
export function addHabit(state: GridState): GridState {
  const habit: Habit = { id: nextHabitId(state.habits), name: '' }
  return { ...state, habits: [...state.habits, habit] }
}

export interface RenameHabitArgs {
  /** Which Habit to rename, by stable id. */
  habitId: string
  /** The new name (may be empty). */
  name: string
}

/**
 * Rename the Habit identified by id, returning a new GridState. Identity is the
 * id, never the name, so the Habit keeps all its existing Links across a rename.
 * An unknown id leaves the state unchanged.
 */
export function renameHabit(
  state: GridState,
  { habitId, name }: RenameHabitArgs,
): GridState {
  return {
    ...state,
    habits: state.habits.map((habit) =>
      habit.id === habitId ? { ...habit, name } : habit,
    ),
  }
}

export interface RemoveHabitArgs {
  /** Which Habit to remove, by stable id. */
  habitId: string
}

/**
 * Remove the Habit identified by id AND drop all of that Habit's Links, returning
 * a new GridState. Other Habits and their Links are left intact. An unknown id
 * leaves the state unchanged.
 */
export function removeHabit(
  state: GridState,
  { habitId }: RemoveHabitArgs,
): GridState {
  return {
    ...state,
    habits: state.habits.filter((habit) => habit.id !== habitId),
    links: state.links.filter((link) => link.habitId !== habitId),
  }
}

/** One Day row in the grid, already classified relative to the injected Today. */
export interface Day {
  date: IsoDate
  classification: DayClassification
  /** True for the single Day matching the injected current date. */
  isToday: boolean
  /** True for the Start Date (the fixed top row). */
  isStartDate: boolean
}

export interface BuildDayListArgs {
  /** The fixed earliest Day in the grid (the top row). */
  startDate: IsoDate
  /** The injected current date. Never read from the clock inside the model. */
  today: IsoDate
  /** How many locked Future Days to expose below Today as empty room ahead. */
  futureBuffer: number
}

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Parse a `YYYY-MM-DD` date to a UTC-anchored epoch day count (tz-safe). */
function toEpochDay(date: IsoDate): number {
  const [year, month, day] = date.split('-').map(Number)
  return Math.floor(Date.UTC(year, month - 1, day) / MS_PER_DAY)
}

function fromEpochDay(epochDay: number): IsoDate {
  const d = new Date(epochDay * MS_PER_DAY)
  const year = d.getUTCFullYear()
  const month = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Build the ordered list of Days from the Start Date forward: every calendar
 * Day from the Start Date up to Today (inclusive), plus `futureBuffer` locked
 * Future Days below Today. Each Day is classified relative to the injected
 * Today — never from the clock.
 */
export function buildDayList({
  startDate,
  today,
  futureBuffer,
}: BuildDayListArgs): Day[] {
  const startEpoch = toEpochDay(startDate)
  const todayEpoch = toEpochDay(today)
  const lastEpoch = todayEpoch + Math.max(0, futureBuffer)

  const days: Day[] = []
  for (let epoch = startEpoch; epoch <= lastEpoch; epoch++) {
    const date = fromEpochDay(epoch)
    days.push({
      date,
      classification: epoch <= todayEpoch ? 'completable' : 'future',
      isToday: epoch === todayEpoch,
      isStartDate: epoch === startEpoch,
    })
  }
  return days
}

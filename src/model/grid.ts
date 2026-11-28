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

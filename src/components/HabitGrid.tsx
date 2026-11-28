import { useEffect, useRef } from 'react'
import { isLinked, isPerfectDay, linkCount } from '../model/grid'
import type { Day, GridState, IsoDate } from '../model/grid'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

/** Format a `YYYY-MM-DD` Day as e.g. "Mon Jan 1" without touching the clock. */
function formatDayLabel(date: IsoDate): string {
  const [year, month, day] = date.split('-').map(Number)
  const weekday = WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()]
  return `${weekday} ${MONTHS[month - 1]} ${day}`
}

interface HabitGridProps {
  state: GridState
  days: Day[]
  /** Forward a circle click back into the model (make on empty, break on filled). */
  onToggleLink: (habitId: string, date: IsoDate) => void
  /** Add a new Habit column. */
  onAddHabit: () => void
  /** Rename a Habit by its stable id (identity is the id, not the name). */
  onRenameHabit: (habitId: string, name: string) => void
  /** Remove a Habit column (the model also drops its Links). */
  onRemoveHabit: (habitId: string) => void
}

/**
 * Grid adapter: renders Habit columns, Day rows, and a circle per (Habit, Day)
 * cell straight from model output, and forwards click intents via onToggleLink.
 * No domain logic lives here — perfect-Day and Link-count come from the pure
 * model (isPerfectDay, linkCount); make/break and Future-Day rules are the
 * model's too.
 *
 * Layout: one scroll container holds the whole grid and scrolls in both
 * directions. The Day-label column is frozen (sticky left) and the Habit header
 * is frozen (sticky top) so both stay in view while scrolling. While the grid is
 * shorter than the viewport the Start Date sits at the top with no scrollbar;
 * once it outgrows the viewport the container scrolls vertically. On mount the
 * view is positioned at Today.
 */
export function HabitGrid({
  state,
  days,
  onToggleLink,
  onAddHabit,
  onRenameHabit,
  onRemoveHabit,
}: HabitGridProps) {
  const { habits } = state

  // Position the view at Today on load. The ref is on the Today row; we scroll
  // it into the middle of the scroll container so it clears the sticky header.
  const todayRowRef = useRef<HTMLTableRowElement>(null)
  useEffect(() => {
    todayRowRef.current?.scrollIntoView({ block: 'center' })
    // Run once on mount; re-scrolling on every state change would fight the user.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="flex h-full flex-col bg-neutral-50">
      <header className="shrink-0 px-4 pt-8 pb-4">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-neutral-900">
          Links
        </h1>
      </header>

      {/* Single scroll container: horizontal when columns overflow, vertical
          when the grid outgrows the viewport. The table is left-aligned and uses
          the full width by default (mobile — no wasted side whitespace on a short
          grid), and only centers with surrounding whitespace at md+ (desktop) via
          md:mx-auto. Either way it still scrolls when the columns overflow, and the
          sticky Day column / scroll-to-Today behavior are unaffected. */}
      <div className="min-h-0 flex-1 overflow-auto px-4 pb-16">
        <table className="border-separate border-spacing-0 md:mx-auto">
          <thead>
            <tr>
              <th className="sticky top-0 left-0 z-30 bg-neutral-50 px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-neutral-400">
                Day
              </th>
              {habits.map((habit, index) => {
                const count = linkCount(state, habit.id)
                return (
                  <th
                    key={habit.id}
                    className="sticky top-0 z-20 w-24 bg-neutral-50 px-2 py-2 align-top text-center text-sm font-medium text-neutral-500"
                  >
                    <div className="flex flex-col items-center gap-1">
                      <input
                        type="text"
                        value={habit.name}
                        placeholder={`Habit ${index + 1}`}
                        aria-label={`Rename Habit ${index + 1}`}
                        onChange={(event) =>
                          onRenameHabit(habit.id, event.target.value)
                        }
                        className="w-full rounded border border-transparent bg-transparent px-1 py-0.5 text-center text-sm font-medium text-neutral-700 placeholder:font-normal placeholder:text-neutral-400 hover:border-neutral-200 focus:border-neutral-400 focus:bg-white focus:outline-none"
                      />
                      <span className="text-xs font-normal tabular-nums text-neutral-400">
                        {count} {count === 1 ? 'link' : 'links'}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveHabit(habit.id)}
                        aria-label={`Remove ${habit.name || `Habit ${index + 1}`}`}
                        title="Remove Habit"
                        className="text-xs text-neutral-300 hover:text-red-500"
                      >
                        Remove
                      </button>
                    </div>
                  </th>
                )
              })}
              <th className="sticky top-0 z-20 w-16 bg-neutral-50 px-2 py-2 align-top text-center">
                <button
                  type="button"
                  onClick={onAddHabit}
                  aria-label="Add Habit"
                  title="Add Habit"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-neutral-300 text-lg leading-none text-neutral-500 hover:border-neutral-500 hover:text-neutral-900"
                >
                  +
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            {days.map((day) => {
              const isFuture = day.classification === 'future'
              const perfect = isPerfectDay(state, day.date)
              // Quiet full-row highlight: Today stays amber; a perfect Day gets a
              // subtle green wash so strong days stand out while scrolling.
              const rowBg = day.isToday
                ? 'bg-amber-50'
                : perfect
                  ? 'bg-emerald-50'
                  : 'bg-neutral-50'
              return (
                <tr
                  key={day.date}
                  ref={day.isToday ? todayRowRef : undefined}
                  className={rowBg}
                >
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 whitespace-nowrap px-3 py-1.5 text-left text-sm font-normal ${rowBg} ${
                      day.isToday
                        ? 'font-semibold text-neutral-900'
                        : perfect
                          ? 'text-emerald-700'
                          : 'text-neutral-500'
                    }`}
                  >
                    {formatDayLabel(day.date)}
                    {day.isToday ? (
                      <span className="ml-2 text-xs font-medium uppercase text-amber-600">
                        Today
                      </span>
                    ) : null}
                  </th>
                  {habits.map((habit, index) => {
                    const label = habit.name || `Habit ${index + 1}`
                    if (isFuture) {
                      return (
                        <td key={habit.id} className="px-2 py-1.5 text-center">
                          <span
                            aria-hidden="true"
                            title="Future Day — locked"
                            className="inline-block h-6 w-6 rounded-full border-2 border-dashed border-neutral-200 bg-transparent opacity-40"
                          />
                        </td>
                      )
                    }
                    const linked = isLinked(state, habit.id, day.date)
                    return (
                      <td key={habit.id} className="px-2 py-1.5 text-center">
                        <button
                          type="button"
                          aria-pressed={linked}
                          aria-label={`${linked ? 'Break' : 'Make'} Link: ${label} on ${formatDayLabel(day.date)}`}
                          onClick={() => onToggleLink(habit.id, day.date)}
                          className={`inline-block h-6 w-6 rounded-full border-2 transition-colors ${
                            linked
                              ? 'border-neutral-900 bg-neutral-900'
                              : 'border-neutral-300 bg-white hover:border-neutral-500'
                          }`}
                        />
                      </td>
                    )
                  })}
                  <td aria-hidden="true" />
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

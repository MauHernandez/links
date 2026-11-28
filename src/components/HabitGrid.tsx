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
 * No domain logic lives here — make/break and Future-Day rules are the model's.
 */
export function HabitGrid({
  state,
  days,
  onToggleLink,
  onAddHabit,
  onRenameHabit,
  onRemoveHabit,
}: HabitGridProps) {
  const { habits, links } = state

  const isLinked = (habitId: string, date: IsoDate) =>
    links.some((link) => link.habitId === habitId && link.date === date)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="mb-6 text-center text-2xl font-semibold tracking-tight text-neutral-900">
        Links
      </h1>

      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-0">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-white px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-neutral-400">
                Day
              </th>
              {habits.map((habit, index) => (
                <th
                  key={habit.id}
                  className="w-24 px-2 py-2 align-top text-center text-sm font-medium text-neutral-500"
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
              ))}
              <th className="w-16 px-2 py-2 align-top text-center">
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
              return (
                <tr
                  key={day.date}
                  className={day.isToday ? 'bg-amber-50' : undefined}
                >
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 whitespace-nowrap px-3 py-1.5 text-left text-sm font-normal ${
                      day.isToday
                        ? 'bg-amber-50 font-semibold text-neutral-900'
                        : 'bg-white text-neutral-500'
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
                    const linked = isLinked(habit.id, day.date)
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

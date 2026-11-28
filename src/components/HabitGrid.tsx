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
}

/**
 * Read-only grid adapter: renders Habit columns, Day rows, and a circle per
 * (Habit, Day) cell straight from model output. No domain logic lives here.
 */
export function HabitGrid({ state, days }: HabitGridProps) {
  const { habits } = state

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
                  className="w-24 px-2 py-2 text-center text-sm font-medium text-neutral-500"
                >
                  {habit.name || `Habit ${index + 1}`}
                </th>
              ))}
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
                  {habits.map((habit) => (
                    <td key={habit.id} className="px-2 py-1.5 text-center">
                      <span
                        aria-disabled={isFuture || undefined}
                        title={isFuture ? 'Future Day — locked' : undefined}
                        className={`inline-block h-6 w-6 rounded-full border-2 ${
                          isFuture
                            ? 'border-dashed border-neutral-200 bg-transparent opacity-40'
                            : 'border-neutral-300 bg-white'
                        }`}
                      />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

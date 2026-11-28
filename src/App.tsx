import { useEffect, useMemo, useState } from 'react'
import { localToday } from './adapters/clock'
import { loadGridState, saveGridState } from './adapters/storage'
import { HabitGrid } from './components/HabitGrid'
import {
  addHabit,
  buildDayList,
  createInitialState,
  removeHabit,
  renameHabit,
  toggleLink,
} from './model/grid'
import type { IsoDate } from './model/grid'

/** Number of locked Future Days to show as empty room ahead below Today. */
const FUTURE_BUFFER = 7

function App() {
  // The clock is read only here, at the adapter boundary, then injected into the
  // pure grid model. The model itself never reads the clock. Today lives in state
  // so it can advance at local midnight while the tab stays open (stories 10, 34).
  const [today, setToday] = useState<IsoDate>(() => localToday())

  // Midnight rollover: a lightweight interval re-reads the local date and updates
  // state ONLY when the date string actually changes, so a new row becomes Today
  // at the natural start of the day without a reload. Polling (rather than a
  // single timer to midnight) stays correct across sleep/wake and clock changes.
  useEffect(() => {
    const interval = setInterval(() => {
      const current = localToday()
      setToday((previous) => (previous === current ? previous : current))
    }, 30_000)
    return () => clearInterval(interval)
  }, [])

  // Hydrate from localStorage when present; otherwise seed first-run state
  // (three placeholder Habits, Start Date = today). Both come from outside the
  // model seam; createInitialState is the only domain-aware call here.
  const [state, setState] = useState(() => loadGridState() ?? createInitialState(today))

  // Auto-save: persist the whole GridState to localStorage on every change.
  useEffect(() => {
    saveGridState(state)
  }, [state])

  const days = useMemo(
    () =>
      buildDayList({
        startDate: state.startDate,
        today,
        futureBuffer: FUTURE_BUFFER,
      }),
    [state.startDate, today],
  )

  // Forward the click intent into the pure model. The model owns the make-vs-break
  // decision (and the Future-Day / Start-Date bounds); the adapter only injects Today.
  const handleToggleLink = (habitId: string, date: IsoDate) => {
    setState((current) => toggleLink(current, { habitId, date, today }))
  }

  // Forward Habit-editing intents into the pure model (persistence is automatic).
  const handleAddHabit = () => setState((current) => addHabit(current))

  const handleRenameHabit = (habitId: string, name: string) =>
    setState((current) => renameHabit(current, { habitId, name }))

  const handleRemoveHabit = (habitId: string) =>
    setState((current) => removeHabit(current, { habitId }))

  return (
    <main className="h-full bg-neutral-50">
      <HabitGrid
        state={state}
        days={days}
        onToggleLink={handleToggleLink}
        onAddHabit={handleAddHabit}
        onRenameHabit={handleRenameHabit}
        onRemoveHabit={handleRemoveHabit}
      />
    </main>
  )
}

export default App

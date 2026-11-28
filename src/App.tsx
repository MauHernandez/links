import { useEffect, useMemo, useState } from 'react'
import { localToday } from './adapters/clock'
import { loadGridState, saveGridState } from './adapters/storage'
import { HabitGrid } from './components/HabitGrid'
import {
  breakLink,
  buildDayList,
  createInitialState,
  makeLink,
} from './model/grid'
import type { IsoDate } from './model/grid'

/** Number of locked Future Days to show as empty room ahead below Today. */
const FUTURE_BUFFER = 7

function App() {
  // The clock is read exactly once here, at the adapter boundary, then injected
  // into the pure grid model. The model itself never reads the clock.
  const today = useMemo(() => localToday(), [])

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

  // Forward the click intent into the pure model: filled -> break, empty -> make.
  const toggleLink = (habitId: string, date: IsoDate) => {
    setState((current) => {
      const isLinked = current.links.some(
        (link) => link.habitId === habitId && link.date === date,
      )
      return isLinked
        ? breakLink(current, { habitId, date })
        : makeLink(current, { habitId, date, today })
    })
  }

  return (
    <main className="min-h-full bg-neutral-50">
      <HabitGrid state={state} days={days} onToggleLink={toggleLink} />
    </main>
  )
}

export default App

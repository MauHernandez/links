import { useMemo } from 'react'
import { localToday } from './adapters/clock'
import { HabitGrid } from './components/HabitGrid'
import { buildDayList, createInitialState } from './model/grid'

/** Number of locked Future Days to show as empty room ahead below Today. */
const FUTURE_BUFFER = 7

function App() {
  // The clock is read exactly once here, at the adapter boundary, then injected
  // into the pure grid model. The model itself never reads the clock.
  const today = useMemo(() => localToday(), [])
  const state = useMemo(() => createInitialState(today), [today])
  const days = useMemo(
    () =>
      buildDayList({
        startDate: state.startDate,
        today,
        futureBuffer: FUTURE_BUFFER,
      }),
    [state.startDate, today],
  )

  return (
    <main className="min-h-full bg-neutral-50">
      <HabitGrid state={state} days={days} />
    </main>
  )
}

export default App

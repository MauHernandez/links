import type { GridState } from '../model/grid'

/**
 * Adapter boundary: a dumb serializer of the pure model's GridState to and from
 * the browser's `localStorage`. It carries NO domain logic — it only reads,
 * writes, and parses JSON. All Links/Habits rules live in the grid model; this
 * adapter never decides anything about them. Not unit-tested in v1 by design.
 */
const STORAGE_KEY = 'links:grid-state'

/** Load the persisted GridState, or `null` on first run / unreadable storage. */
export function loadGridState(): GridState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return null
    return JSON.parse(raw) as GridState
  } catch {
    // Corrupt or inaccessible storage is treated as first run.
    return null
  }
}

/** Persist the whole GridState, overwriting any previous value. */
export function saveGridState(state: GridState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Storage being full or unavailable must not crash the app.
  }
}

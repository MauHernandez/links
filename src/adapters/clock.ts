import type { IsoDate } from '../model/grid'

/**
 * Adapter boundary: read the device's local calendar date as a `YYYY-MM-DD`
 * string. This is the ONLY place the clock is read; the value is then injected
 * into the pure grid model, which never reads the clock itself.
 */
export function localToday(now: Date = new Date()): IsoDate {
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

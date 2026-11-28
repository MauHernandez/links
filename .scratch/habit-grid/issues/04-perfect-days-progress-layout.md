# 04: Perfect days, progress & layout

**What to build:** The app looks finished and feels calm. A **perfect Day** — every current **Habit** Linked on that Day's row — gets a subtle highlight so strong days stand out while scrolling, with no popups, animation, or sound. Each Habit shows its progress as its count of **Links**. And the whole grid gets its minimalist responsive layout: on desktop it's centered with whitespace around it; on mobile it uses the full width; columns are a comfortable fixed width and scroll horizontally when they overflow, with the Day-label column frozen; the view lands on **Today** when opened and the **Start Date** stays pinned at the top until the grid outgrows the screen, after which it scrolls vertically.

**Blocked by:** 03 (Edit Habits).

**Status:** resolved

- [x] A Day where every current Habit is Linked gets a subtle full-row highlight; nothing noisy.
- [x] Each Habit displays its Link count (its progress).
- [x] Desktop: grid is centered with surrounding whitespace. Mobile: grid uses full screen width.
- [x] Columns are fixed-width; when they exceed the available space the grid scrolls horizontally with the Day-label column frozen in place.
- [x] On load, the view is positioned at Today; scrolling up reaches the Start Date.
- [x] The Start Date row stays pinned at the top until the grid outgrows the viewport, then the grid scrolls vertically.
- [x] Perfect-day detection is covered by seam tests, including that adding a new Habit can turn a previously perfect Day non-perfect.

## Comments

- Resolved on `feat/habit-grid` at commit `c5a2ef0`. 44/44 model seam tests pass; `npm run build` and lint clean. Model queries: `linkCount(state, habitId)`, `isPerfectDay(state, date)` (false when no habits). Layout: single scroll container with `sticky` frozen Day-label column + Habit header (z-layered corner), `mx-auto` centering, scroll-to-Today via `scrollIntoView` on mount; perfect-Day = quiet `bg-emerald-50` wash (Today's amber wins when both). Caveat carried to code-review: sticky-freeze / scroll-to-Today not browser-verified by the implementer.

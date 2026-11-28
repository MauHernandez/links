# 02: Make & break Links, persisted

**What to build:** The user can mark a habit done by clicking a circle, and their progress survives a reload. Clicking an empty circle makes a **Link**; clicking a filled one breaks it — a plain toggle with no confirmation. The user can **backfill** any past **Day** from the **Start Date** up to and including **Today**, but **Future Days** can't be Linked. Everything (Habits and Links) auto-saves to the browser so reopening the app shows the same state. The very first visit seeds three placeholder Habits with the **Start Date** set to today.

**Blocked by:** 01 (Scaffold the repo and see the grid).

**Status:** resolved

- [x] Clicking an empty completable circle makes a **Link**; the circle fills.
- [x] Clicking a filled circle breaks the **Link**; the circle empties. No confirmation step.
- [x] Backfill works: a past completable Day can be Linked at any time (e.g. Start Date Jan 1, today Jan 5 → Days 1–5 all Linkable).
- [x] Attempting to Link a **Future Day** is rejected and leaves state unchanged; Future circles are not interactive.
- [x] All Habits and Links persist to `localStorage` automatically on change — no save button — and are restored on reload.
- [x] First-ever run (no persisted state) seeds three placeholder Habits and sets the Start Date to today's local date.
- [x] Model make/break logic and Future-Day rejection are covered by seam tests asserting only observable outcomes (toggle symmetry, backfill allowed, future rejected).

## Comments

- Resolved on `feat/habit-grid` at commit `dd22792`. 19/19 model seam tests pass; `npm run build` succeeds; verified end-to-end in the browser (first-run seed, toggle, reload-persist). Model: `makeLink(state, {habitId, date, today})` (rejects Future Days, idempotent), `breakLink(state, {habitId, date})`. Storage adapter `src/adapters/storage.ts` (`loadGridState`/`saveGridState`, key `links:grid-state`), hydrated in `App.tsx` via `loadGridState() ?? createInitialState(today)` with auto-save effect. Circles are now `<button>`s; `HabitGrid` takes `onToggleLink`.

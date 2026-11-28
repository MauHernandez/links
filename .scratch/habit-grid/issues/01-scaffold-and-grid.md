# 01: Scaffold the repo and see the grid

**What to build:** A running web app that shows the read-only habit grid. Standing this up includes creating the project and connecting it to the GitHub repo, so everything after has a foundation to build and (later) deploy from. On screen: three placeholder **Habit** columns across the top, **Day** rows descending from the **Start Date** (top) into the future, each cell a circle, the **Today** row marked, and **Future Day** circles visibly locked. No interaction yet — the point is that the grid renders correctly from the model.

**Blocked by:** None (can start immediately).

**Status:** resolved

- [x] Project scaffolded with Vite + React + TypeScript, Tailwind for styling, and Vitest as the test runner; `npm run dev` serves a working app and `npm test` runs.
- [x] App/package named `links`.
- [x] Git initialized, `origin` set to `https://github.com/MauHernandez/links.git`, and an initial commit pushed to the remote.
- [x] The pure grid model builds an ordered list of **Days** starting at a given **Start Date** and extending forward past a given (injected) current date, with a buffer of **Future Days** below **Today**.
- [x] The model classifies each **Day** as completable (Start Date ≤ Day ≤ Today) or a locked **Future Day** (Day > Today); the current date is passed in, never read from the clock inside the model.
- [x] The grid renders columns for three placeholder Habits, rows labeled by Day, and a circle per (Habit, Day) cell.
- [x] Today's row is visually marked; Future Day circles are visually distinct and clearly not completable.
- [x] Model behavior is covered by tests at the seam (Day list ordering/start, completable-vs-future classification) asserting only observable output.

## Comments

- Resolved on `feat/habit-grid` at commit `e91cb32`. 11/11 model seam tests pass; `npm run build` succeeds. git init/remote/push were done during orchestration bootstrap. Model public API (for downstream tickets) is in `src/model/grid.ts`: `buildDayList({startDate, today, futureBuffer})`, `createInitialState(today)`; types `GridState { startDate, habits: Habit[], links: Link[] }`, `Habit { id, name }`, `Link { habitId, date }`, `IsoDate` = "YYYY-MM-DD". The only clock read is `localToday` in `src/adapters/clock.ts`, injected into the model.

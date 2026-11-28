# Spec: Links — daily habit grid (v1)

Status: ready-for-agent

## Problem Statement

I want to build a daily habit tracker, but existing apps feel heavy — logins, menus, settings, notifications. I just want to see my habits and my progress at a glance and mark a habit done with a single click. I also want the sense of momentum you get from watching a streak physically grow: a visible chain of marks accumulating down the screen, day after day, so I can see how consistent I've been and feel pulled to keep the chain going.

## Solution

**Links** is a minimalist single-user web app. It shows a grid: **Habits** as editable columns across the top, **Days** as rows descending from a **Start Date** into the future. Each cell is a circle. Clicking an empty circle makes a **Link** (marks that Habit done that Day); clicking a filled one breaks it. As the days pass and I fill circles, an unbroken chain of Links grows down each column — my visible progress. I can fill in days I missed (any past Day back to the Start Date), but I can't mark days that haven't happened yet. No login, no server; my data stays in my own browser. It's deployed as a web app with a live URL.

## User Stories

1. As a user, I want to see my habits as columns across the top of a grid, so that I can track several habits side by side.
2. As a user, I want each column header to be editable by clicking it and typing, so that I can name a Habit (e.g. "gym", "study", "training").
3. As a user, I want to add a new Habit column, so that I can track an additional habit.
4. As a user, I want to rename a Habit at any time, so that I can correct or change what it tracks.
5. As a user, I want to remove a Habit column, so that I can stop tracking a habit I no longer care about.
6. As a user, I want the days shown as rows down the left side, so that each row represents one calendar Day.
7. As a user, I want the top row to be my Start Date (the day I first opened the app), so that the grid has a fixed beginning.
8. As a user, I want rows to descend into the future (each row the next calendar day), so that there is always room ahead of me to keep going.
9. As a user, I want Today to be the row matching the current calendar date, so that I know which row is "now".
10. As a user, I want Today to advance down one row each day automatically, so that the grid reflects the passage of time without any action from me.
11. As a user, I want each cell to look like a circle, so that the grid reads as a clean field of dots.
12. As a user, I want to click an empty circle to make a Link (mark that Habit done that Day), so that logging a habit is a single click.
13. As a user, I want to click a filled circle to break the Link, so that I can undo a mistake without any confirmation step.
14. As a user, I want to fill in past Days I missed (any Day from the Start Date up to and including Today), so that I can backfill when I forget to log on the day itself.
15. As a user, I want Future Days to be locked (not clickable), so that I can't mark a day that hasn't happened yet.
16. As a user, I want Future Days to be visually distinguishable from completable Days, so that I understand why I can't click them.
17. As a user, I want the filled Links in a column to accumulate down the screen, so that I can see my progress grow as a chain.
18. As a user, I want to see how many Links I've made for a Habit (its progress), so that I can gauge my consistency.
19. As a user, I want a perfect Day (every Habit Linked on that Day's row) to get a subtle visual highlight, so that strong days stand out as I scroll.
20. As a user, I want the perfect-day highlight to be quiet (no popups, no animation, no sound), so that the app stays minimal.
21. As a user, I want the Start Date row to stay pinned at the top until the grid outgrows the screen, so that the beginning of my journey stays in view early on.
22. As a user, I want the grid to scroll vertically once it outgrows the screen, so that I can keep adding days indefinitely.
23. As a user, I want the view positioned at Today when I open the app, so that I land where I need to act.
24. As a user, I want to scroll up to reach the Start Date, so that I can review my history.
25. As a user, on a computer I want the grid centered with whitespace around it, so that the app feels calm and minimal.
26. As a user, on a mobile device I want the grid to use the full screen width, so that no space is wasted on a small screen.
27. As a user, I want Habit columns to be a comfortable fixed width, so that circles never get cramped as I add habits.
28. As a user, when I have more Habits than fit, I want to scroll horizontally, so that I can reach every column.
29. As a user, I want the Day labels (left column) to stay frozen while I scroll horizontally, so that I always know which Day a circle belongs to.
30. As a user, I want my Habits and Links saved automatically, so that I never have to press a save button.
31. As a user, I want my data still present when I reopen the app in the same browser, so that my progress persists between sessions.
32. As a user, on my first ever visit I want to see three placeholder Habit columns ready to rename, so that I have a usable grid immediately instead of a blank screen.
33. As a user, I want "today" to be whatever date my own device says, so that I don't have to configure a timezone.
34. As a user, I want the day to roll over at my local midnight, so that a new row becomes Today at the natural start of my day.
35. As a user, I want the live app reachable at a URL, so that I can open it from my devices' browsers.

## Implementation Decisions

- **Stack:** Vite + React + TypeScript, styled with Tailwind. Data persisted to browser `localStorage`. Deployed as a static site to Vercel. (See ADR-0001: browser-local, single-user, no backend in v1.)
- **One seam — the grid model:** A pure, framework-free module owns all domain logic. It never reads the clock or storage itself; the current date is passed in as an argument, and state is passed in and returned. It is the only place tested directly.
- **Model responsibilities:**
  - Build the ordered list of **Days** from the **Start Date** forward, given a current date.
  - Classify each Day as completable (Start Date ≤ Day ≤ Today) or a locked **Future Day** (Day > Today).
  - Make a **Link** for a (Habit, Day) pair; reject making a Link on a Future Day.
  - Break an existing **Link** for a (Habit, Day) pair.
  - Add a **Habit**, rename a **Habit**, remove a **Habit** (and its Links).
  - Report **Link** count per **Habit**.
  - Detect a **perfect Day** (every current Habit Linked on a given Day).
- **Dates:** A Day is a calendar date with no time component, interpreted in the device's local timezone. "Today" is derived from the local device clock at the adapter boundary and injected into the model; day rollover happens at local midnight.
- **Start Date:** Set once to the local date on first run and then fixed; it does not move.
- **Identity:** Each Habit has a stable id independent of its name, so renaming a Habit preserves its Links. A Link is identified by (Habit id, Day).
- **Future buffer:** The model exposes enough Future Days below Today that the UI can always render empty room ahead; the grid is open-ended, not a fixed-length challenge.
- **Adapters (outside the seam):**
  - **React components** render model state and forward user intents (click circle, edit header, add/remove Habit) back into model calls. No domain logic in components.
  - **localStorage adapter** loads the persisted model state on startup and writes it back whenever state changes. It is a dumb serializer of the model's state.
- **First run:** When no persisted state exists, initialize with three placeholder Habits and the Start Date set to today.
- **Layout:** Minimalist. Desktop centers the grid with surrounding whitespace; mobile uses full width. Columns are fixed-width with horizontal scroll on overflow, and the Day-label column is frozen during horizontal scroll. Vertical scrolling lands on Today at load.

## Testing Decisions

- **Test only external behavior at the seam.** Tests call the grid model's public functions with an injected current date and assert on the returned state / query results. They must not assert on internal data structures, private helpers, or implementation details — only on observable outcomes (which Days are completable, whether a Link was made or rejected, Link counts, perfect-day results, Habit add/rename/remove effects).
- **Module under test:** the pure grid model only. React components and the localStorage adapter are deliberately not unit-tested in v1; they are thin and carry no logic worth a test at this seam.
- **Representative cases to cover:**
  - Day list starts at the Start Date and is ordered forward.
  - A Day between Start Date and Today (inclusive) is completable; a Day after Today is a locked Future Day.
  - **Backfill:** making a Link on a past completable Day succeeds (Jan 1 start, "today" = Jan 5 → Days 1–5 all completable).
  - Making a Link on a Future Day is rejected and leaves state unchanged.
  - Breaking an existing Link removes it; the toggle is symmetric (make then break returns to empty).
  - Renaming a Habit preserves its existing Links (identity is the id, not the name).
  - Removing a Habit removes its Links and drops it from perfect-day calculations.
  - Link count per Habit reflects only made Links.
  - Perfect-day detection: true only when every current Habit is Linked on that Day; adding a new Habit can turn a previously perfect Day non-perfect.
- **Prior art:** none yet — this is the first module in a greenfield repo, so these tests establish the pattern (pure module, injected clock, behavior-only assertions) for future features to follow.

## Out of Scope

- Accounts, authentication, and any backend or server-side storage.
- Cross-device sync; data lives in a single browser only (ADR-0001).
- Fixed-length challenges, goals, reminders, or notifications.
- Streak math beyond a raw Link count (e.g. "longest unbroken chain", current-streak counters) — not in v1.
- Editing or moving the Start Date after first run.
- Reordering Habit columns by drag.
- Per-habit colors, icons, notes, or scheduling (e.g. "only Mondays").
- Importing/exporting data, undo history beyond toggling a single Link.
- Timezone configuration; the device's local date is authoritative.

## Further Notes

- The product name is **Links**; the working directory is currently `steps` and may be renamed later — the app/package name should be `links`.
- The chain metaphor ("don't break the chain") is the emotional core; the UI should make the growing vertical chain of Links feel satisfying while staying visually quiet.
- Keeping the clock and storage out of the model is what makes the seam testable without fake timers — preserve that boundary as the app grows.

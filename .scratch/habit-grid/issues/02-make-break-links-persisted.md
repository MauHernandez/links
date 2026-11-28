# 02: Make & break Links, persisted

**What to build:** The user can mark a habit done by clicking a circle, and their progress survives a reload. Clicking an empty circle makes a **Link**; clicking a filled one breaks it — a plain toggle with no confirmation. The user can **backfill** any past **Day** from the **Start Date** up to and including **Today**, but **Future Days** can't be Linked. Everything (Habits and Links) auto-saves to the browser so reopening the app shows the same state. The very first visit seeds three placeholder Habits with the **Start Date** set to today.

**Blocked by:** 01 (Scaffold the repo and see the grid).

**Status:** ready-for-agent

- [ ] Clicking an empty completable circle makes a **Link**; the circle fills.
- [ ] Clicking a filled circle breaks the **Link**; the circle empties. No confirmation step.
- [ ] Backfill works: a past completable Day can be Linked at any time (e.g. Start Date Jan 1, today Jan 5 → Days 1–5 all Linkable).
- [ ] Attempting to Link a **Future Day** is rejected and leaves state unchanged; Future circles are not interactive.
- [ ] All Habits and Links persist to `localStorage` automatically on change — no save button — and are restored on reload.
- [ ] First-ever run (no persisted state) seeds three placeholder Habits and sets the Start Date to today's local date.
- [ ] Model make/break logic and Future-Day rejection are covered by seam tests asserting only observable outcomes (toggle symmetry, backfill allowed, future rejected).

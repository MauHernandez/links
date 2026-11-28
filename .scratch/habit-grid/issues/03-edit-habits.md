# 03: Edit Habits

**What to build:** The user can shape their own set of habits. They can rename a column by clicking its header and typing, add a new **Habit** column, and remove one they no longer want. Renaming never loses progress: a **Habit** keeps its **Links** across a rename because its identity is a stable id, not its name. Removing a Habit removes it and its Links. All edits persist like everything else.

**Blocked by:** 02 (Make & break Links, persisted).

**Status:** resolved

- [x] A column header is editable inline (click, type) to rename its **Habit**.
- [x] The user can add a new Habit column.
- [x] The user can remove a Habit column, which also removes that Habit's **Links**.
- [x] Each Habit has a stable id independent of its name; renaming preserves all existing Links for that Habit.
- [x] Habit edits (add / rename / remove) persist and survive reload.
- [x] Model add / rename / remove is covered by seam tests, including that a rename preserves Links and a remove drops the Habit and its Links.

## Comments

- Resolved on `feat/habit-grid` at commit `b989ded`. 34/34 model seam tests pass; `npm run build` and lint clean. Model: `addHabit(state)`, `renameHabit(state,{habitId,name})` (preserves Links), `removeHabit(state,{habitId})` (drops Habit + its Links). Ids are deterministic/pure via `nextHabitId` (`habit-<highest+1>`, never reused) — keeps the model pure/testable. `HabitGrid` gains `onAddHabit`/`onRenameHabit`/`onRemoveHabit`; headers are controlled inputs, per-column Remove button, trailing "+" to add. Storage unchanged (whole-state serializer).

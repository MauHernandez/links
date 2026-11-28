# 03: Edit Habits

**What to build:** The user can shape their own set of habits. They can rename a column by clicking its header and typing, add a new **Habit** column, and remove one they no longer want. Renaming never loses progress: a **Habit** keeps its **Links** across a rename because its identity is a stable id, not its name. Removing a Habit removes it and its Links. All edits persist like everything else.

**Blocked by:** 02 (Make & break Links, persisted).

**Status:** ready-for-agent

- [ ] A column header is editable inline (click, type) to rename its **Habit**.
- [ ] The user can add a new Habit column.
- [ ] The user can remove a Habit column, which also removes that Habit's **Links**.
- [ ] Each Habit has a stable id independent of its name; renaming preserves all existing Links for that Habit.
- [ ] Habit edits (add / rename / remove) persist and survive reload.
- [ ] Model add / rename / remove is covered by seam tests, including that a rename preserves Links and a remove drops the Habit and its Links.

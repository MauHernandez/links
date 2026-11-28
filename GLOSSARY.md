# Links

A single-user web app for tracking daily habits as a grid of circles. Columns are **Habits**, rows are **Days** descending from a **Start Date** into the future, and completing a habit on a day fills in a circle. Over time the filled circles accumulate down the screen as a visible record of progress.

## Language

**Habit**:
A recurring activity the user wants to do every day, shown as one editable column (e.g. gym, study, training). Habits can be added, renamed, and removed.
_Avoid_: Task, goal, activity, column

**Day**:
A single calendar date, shown as one row. Each **Day** holds one circle per **Habit**.
_Avoid_: Row, date, entry

**Start Date**:
The earliest **Day** in the grid — the top row, fixed when tracking begins. No **Day** before the **Start Date** exists in the grid.
_Avoid_: Day one, origin, beginning

**Today**:
The **Day** matching the current calendar date. It advances down one row each day. **Days** after **Today** are **Future Days**.
_Avoid_: Current day, now

**Future Day**:
Any **Day** after **Today**. A **Future Day** cannot be completed until it arrives.
_Avoid_: Upcoming day

**Link**:
A single **Habit** completed on a single **Day** — one filled circle. Clicking an empty circle makes a **Link**; clicking a filled one breaks it. A **Habit**'s progress is its chain of **Links** down the column.
_Avoid_: Step, check, mark, completion, dot, tick

**Backfill**:
Completing a past **Day** retroactively — any **Day** from the **Start Date** up to and including **Today** can be completed at any time, not just on the day itself.
_Avoid_: Backdate, retro-log

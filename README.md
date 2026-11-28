# Links

A minimalist single-user web app for tracking daily habits as a grid of circles. Columns are **Habits**, rows are **Days** descending from a **Start Date** into the future, and completing a habit on a day makes a **Link** (a filled circle). Over time the Links accumulate down the screen as an unbroken chain — your progress. No login; data lives in your browser.

**Live app:** https://steps-indol.vercel.app

## How it works

- **Columns = Habits** — click a header to rename, use `+` to add, remove to delete. First run seeds 3 placeholders.
- **Rows = Days** — top row is the Start Date (the day you first opened it); rows descend into the future. Today is highlighted and advances automatically at local midnight.
- **Click a circle** to make a Link; click again to break it. You can backfill any past day from the Start Date up to today; future days are locked.
- A **perfect day** (every habit Linked) gets a subtle highlight; each habit shows its Link count.

## Development

```
npm install
npm run dev      # local dev server
npm test         # run the model tests
npm run build    # production build
npm run lint
```

The domain logic lives in one pure, framework-free module (`src/model/grid.ts`) that never reads the clock or storage — the current date is injected and state is passed in/out. React components and the `localStorage` adapter are thin wrappers around it. See `GLOSSARY.md`, `docs/adr/`, and `.scratch/habit-grid/` for the domain model, decisions, and spec.

## Deployment

Deployed as a static Vite build to Vercel (auto-detected; no config). Pushes to `main` auto-redeploy. For the URL to be publicly reachable, Vercel **Deployment Protection → Vercel Authentication** must be disabled in project settings.

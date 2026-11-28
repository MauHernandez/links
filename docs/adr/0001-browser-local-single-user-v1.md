# Browser-local, single-user persistence for v1

v1 of Links stores all data (Habits and Links) in the browser's `localStorage` with no backend, no accounts, and no sync. We chose this to ship a deployed web app as fast as possible and keep the experience minimal.

## Considered Options

- **Browser-local (chosen):** zero infrastructure, instant to deploy as a static site, works offline.
- **Backend + accounts (deferred):** enables multi-device sync and sharing, but adds auth, a database, and hosting cost/complexity we don't need yet.

## Consequences

- Data is tied to one browser on one device; clearing site data loses it, and there is no cross-device sync.
- The domain model (Habits, Days, Steps) is kept independent of storage so a backend can be added later behind the same concepts without a rewrite.

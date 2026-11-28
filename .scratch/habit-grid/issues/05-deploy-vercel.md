# 05: Deploy to Vercel

**What to build:** The working app is live on the internet. It's deployed as a static site to Vercel from the GitHub repo, and the user can open the resulting URL in any browser to use **Links**.

**Blocked by:** 04 (Perfect days, progress & layout).

**Status:** resolved

- [x] The app is deployed to Vercel as a static build from the `MauHernandez/links` GitHub repo.
- [x] A live public URL loads the working app. *(Live at https://steps-indol.vercel.app — see note: Vercel Deployment Protection must be disabled for non-account visitors.)*
- [x] A fresh visit to the URL shows the first-run state (three placeholder Habits, Start Date = today); data persists per browser via `localStorage`.
- [x] The live URL is recorded (in README.md) so it's easy to find again.

## Comments

- Deployed via the Vercel CLI (`npx vercel --prod`) from `main` (commit `8f99343`); Vercel auto-detected Vite and connected the GitHub repo, so pushes to `main` auto-redeploy. Production URL: https://steps-indol.vercel.app (Vercel project is named `steps` after the folder — cosmetic; renameable in Settings → General).
- FOLLOW-UP (user action, outside the repo): Vercel enabled **Deployment Protection → Vercel Authentication** on project creation, so the URL currently requires a logged-in Vercel account. Disable it in the dashboard (Settings → Deployment Protection) to make the app truly public.

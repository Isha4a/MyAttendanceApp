# Contributing to My Attendance

## Workflow
1. Fork / branch off `main`: `git checkout -b feat/short-description`
2. Make your change. Keep controllers thin — business logic (like predictor
   math) belongs in `backend/src/services/`, not in route handlers.
3. Add or update tests under `backend/src/**/*.test.js` for anything touching
   the predictor engine or attendance logic.
4. Run `npm test` and `npm run dev` locally to confirm nothing's broken.
5. Commit with a clear message (`fix:`, `feat:`, `docs:` prefixes welcome but
   not required) and open a PR describing what changed and why.

## Code style
- Backend: plain Node/Express, CommonJS (`require`), async/await — no unhandled
  promise rejections in route handlers.
- Frontend: functional React components, hooks over classes.
- Keep secrets out of code — anything sensitive goes in `.env` (see `.env.example`).

## Reporting issues
Open a GitHub issue with: what you expected, what happened instead, and
steps to reproduce. For predictor-engine bugs, include the `present`/`total`
numbers that produced the wrong result — it's the fastest way to turn it into
a regression test.

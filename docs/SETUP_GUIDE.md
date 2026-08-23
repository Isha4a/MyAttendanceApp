# Step-by-Step: Build & Run My Attendance

This walks through getting the whole system running locally, and explains
*why* each step exists so you can explain it in your project viva/demo.

## 1. Prerequisites
- Node.js 18+ and npm
- Docker (for a local PostgreSQL — or install Postgres natively if you prefer)

## 2. Start the database
```bash
cd backend
docker compose up -d
```
This spins up a PostgreSQL 16 container matching the SRS's open-source DB
constraint (section 6). Data persists in a Docker volume between restarts.

## 3. Configure environment variables
```bash
cp .env.example .env
```
Generate a real `JWT_SECRET`:
```bash
openssl rand -base64 48
```
Paste it into `.env`. This secret signs every login token — anyone with it
could forge a valid session, so it must never be committed to git (it isn't;
see `.gitignore`).

## 4. Install dependencies & create the schema
```bash
npm install
npx prisma migrate dev --name init
```
`prisma migrate dev` reads `prisma/schema.prisma` and creates matching tables
in PostgreSQL. Re-run this any time you edit the schema.

## 5. Seed demo data
```bash
npm run seed
```
Creates one admin, one teacher, two students, one course, and one holiday so
you have something to log in with immediately (see `prisma/seed.js` for the
credentials).

## 6. Run the backend
```bash
npm run dev
```
Visit `http://localhost:4000/health` — you should see `{"status":"ok"}`.

## 7. Run the frontend
```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```
Visit `http://localhost:5173`. Log in with `teacher@my-attendance.dev` /
`Teach@123` or `aisha@my-attendance.dev` / `Student@123` from the seed data.

**This is where your Figma design comes in**: everything in
`frontend/src/pages/*.jsx` is a bare-bones placeholder wired to the real API.
Export your Figma screens as components and swap the JSX inside each page —
the `useState`/`useEffect`/API-call logic doesn't need to change.

## 8. Try the full flow manually
1. Log in as the teacher → start a session for course `CS301`.
2. Flip a student to ABSENT, submit.
3. Log in as that student (or watch the console log) → their dashboard
   updates via WebSocket within ~1 second, and `predictor.message` tells them
   exactly how many classes they need to recover or can safely skip.
4. Log in as admin → override that attendance record with a reason → check
   `GET /admin/audit-logs` to see it logged.

## 9. Run the tests
```bash
cd backend
npm test
```
This runs the predictor engine's unit tests (`predictorService.test.js`),
which verify the FR-3 formulas against hand-worked examples.

## 10. Deploying
- Backend: any Node host (Render, Railway, a college server) + managed
  PostgreSQL (Neon, Supabase, or self-hosted).
- Frontend: `npm run build` produces a static `dist/` folder deployable to
  Vercel/Netlify/GitHub Pages — just point `VITE_API_URL` at your deployed
  backend.
- Keep `.env` values as host-level secrets, never in the repo.

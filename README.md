# My Attendance

**Real-time attendance management with a holiday-aware 75% bunk & recovery predictor**, built to spec from a university SRS (Software Requirements Specification). Teachers take live roll call in single taps; students see their attendance percentage update instantly and know exactly how many classes they can skip or must attend to stay eligible; admins manage the holiday calendar and every manual correction is audit-logged.

## Why "My Attendance"
It's not just a register — it's *my* attendance: each student gets a live, personal view of exactly where they stand and what to do next (the "bunk predictor"), instead of a static number a teacher tallies at the end of the semester.

## Features
- 🔐 **Role-based access** — Student / Teacher / Admin, JWT-authenticated
- ⚡ **Real-time roll call** — roster defaults to Present, teacher flips exceptions, students see updates via WebSocket in under a second
- 📊 **75% Bunk & Recovery Predictor** — tells students `"Attend 4 more classes"` or `"Safe to skip 3 classes"`, cross-referenced against the official holiday calendar
- 🗓️ **Admin console** — holiday CRUD, manual attendance overrides with mandatory reason + full audit trail
- 🎨 **Bring your own UI** — a thin, fully-wired frontend layer designed to drop your Figma design straight in

## Repository structure
```
my-attendance/
├── backend/                # Express + Prisma + PostgreSQL API
│   ├── prisma/schema.prisma
│   └── src/
│       ├── controllers/    # route handlers
│       ├── services/       # predictor engine, WebSocket layer
│       ├── middleware/     # JWT auth, RBAC
│       └── routes/
├── frontend/                # React + Vite — placeholder pages wired to the API
│   └── src/{api,hooks,pages}/
└── docs/
    ├── ARCHITECTURE.md
    ├── API.md
    ├── ER_DIAGRAM.md
    └── SETUP_GUIDE.md        # ← start here for step-by-step instructions
```

## Quick start
```bash
# 1. Database
cd backend && docker compose up -d

# 2. Backend
cp .env.example .env   # then set JWT_SECRET
npm install && npx prisma migrate dev --name init && npm run seed && npm run dev

# 3. Frontend
cd ../frontend && cp .env.example .env && npm install && npm run dev
```
Full walkthrough with explanations: **[docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)**.

## Tech stack
Node.js / Express · PostgreSQL / Prisma · Socket.io · JWT + bcrypt · React + Vite (frontend shell — swap in your Figma design)

## Requirements traceability
Every functional/non-functional requirement in the original SRS maps to a specific file — see comments in `backend/src/services/predictorService.js` (FR-3), `backend/src/controllers/teacherController.js` (FR-2), `backend/src/controllers/adminController.js` (FR-4), and `backend/prisma/schema.prisma` (data model for all of it).

## License
MIT — see [LICENSE](LICENSE).

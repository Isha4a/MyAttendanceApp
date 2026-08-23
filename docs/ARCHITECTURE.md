# Architecture

```
┌─────────────────┐      REST (JWT)       ┌──────────────────┐
│  Frontend (SPA)  │ ───────────────────▶ │  Express API      │
│  React + Vite    │ ◀─────────────────── │  (backend/)       │
│  your Figma UI   │      WebSocket        │                  │
└─────────────────┘ ◀──────────────────── │  ┌─────────────┐  │
                                            │  │ Predictor   │  │
                                            │  │ Engine      │  │
                                            │  └─────────────┘  │
                                            │  ┌─────────────┐  │
                                            │  │ Socket.io   │  │
                                            │  │ real-time   │  │
                                            │  │ layer       │  │
                                            │  └─────────────┘  │
                                            └─────────┬─────────┘
                                                       │ Prisma ORM
                                                       ▼
                                            ┌──────────────────┐
                                            │  PostgreSQL       │
                                            └──────────────────┘
```

## Why these choices
- **Express + Prisma + PostgreSQL**: matches the SRS's open-source constraint
  (section 6) and gives you migrations, type-safe queries, and a schema that
  doubles as documentation (`backend/prisma/schema.prisma`).
- **Socket.io** for FR-2.2/NFR-2 (sub-1-second live push) — REST alone can't
  push to idle student dashboards; a persistent WebSocket connection can.
- **JWT auth** — stateless, works cleanly for both REST and WebSocket auth
  (the same token authenticates both, see `services/socketService.js`).
- **RBAC as middleware**, not scattered `if` checks — every route explicitly
  declares which of Student/Teacher/Admin may call it (FR-1.2).
- **Frontend kept deliberately thin** — this repo builds the data layer
  (`api/client.js`, `hooks/useLiveAttendance.js`) and functional placeholder
  pages. Swap the JSX markup for your Figma export; the logic underneath
  doesn't need to change.

## Request flow: a roll call, end to end
1. Teacher opens a class → `POST /teacher/sessions` creates a `ClassSession`
   and bulk-inserts one `AttendanceRecord` per enrolled student, defaulted to
   `PRESENT` (FR-2.1).
2. Teacher taps to flip anyone who's absent, then `POST /teacher/sessions/:id/attendance`
   commits the final statuses inside a Prisma transaction (satisfies the
   "transactional locking" constraint in SRS §6).
3. The server recomputes each affected student's live percentage and predictor,
   then `broadcastAttendanceUpdate` emits `attendance:update` to that student's
   personal Socket.io room.
4. The student's dashboard (subscribed via `useLiveAttendance`) receives the
   push and re-fetches `/student/me/attendance`, which runs the FR-3 predictor
   engine holiday-aware against the `Holiday` table.

## Data isolation (NFR-4)
Every student-facing route (`/student/*`) derives the student ID **only** from
the verified JWT (`req.user.id`) — never from a route parameter — so there is
no way to request another student's records by changing an ID in the URL.
